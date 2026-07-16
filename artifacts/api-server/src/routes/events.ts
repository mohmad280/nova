import { Router, type IRouter } from "express";
import { eq, and, gte, lte, like, sql, desc, avg } from "drizzle-orm";
import { db, eventsTable, registrationsTable, feedbackTable, usersTable, attendanceTable } from "@workspace/db";
import { requireAuth, requireRole } from "../middlewares/requireAuth";

const router: IRouter = Router();

// GET /events — list and filter
router.get("/events", requireAuth, async (req, res): Promise<void> => {
  const { field, type, location, level, dateFrom, dateTo, search } = req.query as Record<string, string>;

  const conditions = [eq(eventsTable.status, "published")];
  if (field) conditions.push(eq(eventsTable.field, field));
  if (type) conditions.push(eq(eventsTable.type, type));
  if (location) conditions.push(like(eventsTable.location, `%${location}%`));
  if (level) conditions.push(eq(eventsTable.level, level));
  if (dateFrom) conditions.push(gte(eventsTable.date, dateFrom));
  if (dateTo) conditions.push(lte(eventsTable.date, dateTo));
  if (search) conditions.push(like(eventsTable.title, `%${search}%`));

  const events = await db
    .select({
      id: eventsTable.id,
      title: eventsTable.title,
      description: eventsTable.description,
      type: eventsTable.type,
      date: eventsTable.date,
      time: eventsTable.time,
      location: eventsTable.location,
      capacity: eventsTable.capacity,
      targetAudience: eventsTable.targetAudience,
      field: eventsTable.field,
      level: eventsTable.level,
      prerequisites: eventsTable.prerequisites,
      benefits: eventsTable.benefits,
      status: eventsTable.status,
      organizerId: eventsTable.organizerId,
      createdAt: eventsTable.createdAt,
      organizerName: usersTable.name,
      registrationCount: sql<number>`cast(count(distinct ${registrationsTable.id}) filter (where ${registrationsTable.status} = 'registered') as int)`,
      averageRating: avg(feedbackTable.rating),
    })
    .from(eventsTable)
    .leftJoin(usersTable, eq(eventsTable.organizerId, usersTable.id))
    .leftJoin(registrationsTable, eq(eventsTable.id, registrationsTable.eventId))
    .leftJoin(feedbackTable, eq(eventsTable.id, feedbackTable.eventId))
    .where(and(...conditions))
    .groupBy(eventsTable.id, usersTable.name)
    .orderBy(desc(eventsTable.date));

  res.json(events.map(e => ({ ...e, averageRating: e.averageRating ? parseFloat(String(e.averageRating)) : null })));
});

// GET /events/recommended
router.get("/events/recommended", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const [student] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

  const events = await db
    .select({
      id: eventsTable.id,
      title: eventsTable.title,
      description: eventsTable.description,
      type: eventsTable.type,
      date: eventsTable.date,
      time: eventsTable.time,
      location: eventsTable.location,
      capacity: eventsTable.capacity,
      targetAudience: eventsTable.targetAudience,
      field: eventsTable.field,
      level: eventsTable.level,
      prerequisites: eventsTable.prerequisites,
      benefits: eventsTable.benefits,
      status: eventsTable.status,
      organizerId: eventsTable.organizerId,
      createdAt: eventsTable.createdAt,
      organizerName: usersTable.name,
      registrationCount: sql<number>`cast(count(distinct ${registrationsTable.id}) filter (where ${registrationsTable.status} = 'registered') as int)`,
      averageRating: avg(feedbackTable.rating),
    })
    .from(eventsTable)
    .leftJoin(usersTable, eq(eventsTable.organizerId, usersTable.id))
    .leftJoin(registrationsTable, eq(eventsTable.id, registrationsTable.eventId))
    .leftJoin(feedbackTable, eq(eventsTable.id, feedbackTable.eventId))
    .where(eq(eventsTable.status, "published"))
    .groupBy(eventsTable.id, usersTable.name)
    .orderBy(desc(eventsTable.date))
    .limit(20);

  const recommendations = events.map((event) => {
    const reasons: string[] = [];
    let score = 40;

    const studentInterests = (student?.interests ?? "").toLowerCase();
    const studentMajor = (student?.major ?? "").toLowerCase();
    const studentGoals = (student?.careerGoals ?? "").toLowerCase();
    const eventField = (event.field ?? "").toLowerCase();
    const eventTitle = (event.title ?? "").toLowerCase();

    if (studentMajor && eventField.includes(studentMajor)) {
      score += 30;
      reasons.push("Related to your major");
    }
    if (studentInterests && (studentInterests.includes(eventField) || eventField.split(" ").some(w => studentInterests.includes(w)))) {
      score += 20;
      reasons.push("Matches your interests");
    }
    if (studentGoals && (eventTitle.includes("ai") || eventTitle.includes("career") || eventField.includes("career"))) {
      score += 15;
      reasons.push("Helps you achieve your career goal");
    }
    if ((parseFloat(String(event.averageRating ?? 0)) || 0) >= 4) {
      score += 10;
      reasons.push("Highly rated by past attendees");
    }
    if (reasons.length === 0) reasons.push("Popular event on campus");

    return {
      event: { ...event, averageRating: event.averageRating ? parseFloat(String(event.averageRating)) : null },
      matchScore: Math.min(score, 99),
      reasons,
    };
  });

  recommendations.sort((a, b) => b.matchScore - a.matchScore);
  res.json(recommendations.slice(0, 10));
});

// GET /events/stats
router.get("/events/stats", requireAuth, async (req, res): Promise<void> => {
  const [totals] = await db
    .select({
      totalEvents: sql<number>`cast(count(*) as int)`,
      publishedEvents: sql<number>`cast(count(*) filter (where ${eventsTable.status} = 'published') as int)`,
    })
    .from(eventsTable);

  const [regTotals] = await db
    .select({ totalRegistrations: sql<number>`cast(count(*) as int)` })
    .from(registrationsTable)
    .where(eq(registrationsTable.status, "registered"));

  const [attTotals] = await db
    .select({ totalAttended: sql<number>`cast(count(*) as int)` })
    .from(attendanceTable);

  const rate = regTotals.totalRegistrations > 0
    ? (attTotals.totalAttended / regTotals.totalRegistrations) * 100
    : 0;

  const topFields = await db
    .select({ field: eventsTable.field, count: sql<number>`cast(count(*) as int)` })
    .from(eventsTable)
    .groupBy(eventsTable.field)
    .orderBy(desc(sql`count(*)`))
    .limit(5);

  res.json({
    totalEvents: totals.totalEvents,
    publishedEvents: totals.publishedEvents,
    totalRegistrations: regTotals.totalRegistrations,
    averageAttendanceRate: Math.round(rate * 10) / 10,
    topFields,
  });
});

// GET /events/:id
router.get("/events/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [event] = await db
    .select({
      id: eventsTable.id,
      title: eventsTable.title,
      description: eventsTable.description,
      type: eventsTable.type,
      date: eventsTable.date,
      time: eventsTable.time,
      location: eventsTable.location,
      capacity: eventsTable.capacity,
      targetAudience: eventsTable.targetAudience,
      field: eventsTable.field,
      level: eventsTable.level,
      prerequisites: eventsTable.prerequisites,
      benefits: eventsTable.benefits,
      status: eventsTable.status,
      organizerId: eventsTable.organizerId,
      createdAt: eventsTable.createdAt,
      organizerName: usersTable.name,
      registrationCount: sql<number>`cast(count(distinct ${registrationsTable.id}) filter (where ${registrationsTable.status} = 'registered') as int)`,
      averageRating: avg(feedbackTable.rating),
    })
    .from(eventsTable)
    .leftJoin(usersTable, eq(eventsTable.organizerId, usersTable.id))
    .leftJoin(registrationsTable, eq(eventsTable.id, registrationsTable.eventId))
    .leftJoin(feedbackTable, eq(eventsTable.id, feedbackTable.eventId))
    .where(eq(eventsTable.id, id))
    .groupBy(eventsTable.id, usersTable.name);

  if (!event) { res.status(404).json({ error: "Event not found" }); return; }
  res.json({ ...event, averageRating: event.averageRating ? parseFloat(String(event.averageRating)) : null });
});

// POST /events
router.post("/events", requireAuth, requireRole("organizer", "admin"), async (req, res): Promise<void> => {
  const { title, description, type, date, time, location, capacity, targetAudience, field, level, prerequisites, benefits, status } = req.body;
  if (!title || !description || !type || !date || !time || !location || !capacity || !field) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const [event] = await db
    .insert(eventsTable)
    .values({
      title, description, type, date, time, location,
      capacity: Number(capacity),
      targetAudience, field, level, prerequisites, benefits,
      status: status ?? "draft",
      organizerId: req.user!.userId,
    })
    .returning();

  res.status(201).json({ ...event, organizerName: null, registrationCount: 0, averageRating: null });
});

// PUT /events/:id
router.put("/events/:id", requireAuth, requireRole("organizer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [existing] = await db.select().from(eventsTable).where(eq(eventsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Event not found" }); return; }
  if (req.user!.role !== "admin" && existing.organizerId !== req.user!.userId) {
    res.status(403).json({ error: "Forbidden" }); return;
  }

  const updates: Record<string, unknown> = {};
  const fields = ["title", "description", "type", "date", "time", "location", "capacity", "targetAudience", "field", "level", "prerequisites", "benefits", "status"];
  for (const f of fields) {
    if (req.body[f] !== undefined) updates[f] = req.body[f];
  }
  if (updates.capacity) updates.capacity = Number(updates.capacity);

  const [updated] = await db.update(eventsTable).set(updates).where(eq(eventsTable.id, id)).returning();
  res.json({ ...updated, organizerName: null, registrationCount: 0, averageRating: null });
});

// DELETE /events/:id
router.delete("/events/:id", requireAuth, requireRole("organizer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [existing] = await db.select().from(eventsTable).where(eq(eventsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Event not found" }); return; }
  if (req.user!.role !== "admin" && existing.organizerId !== req.user!.userId) {
    res.status(403).json({ error: "Forbidden" }); return;
  }

  await db.delete(eventsTable).where(eq(eventsTable.id, id));
  res.sendStatus(204);
});

// GET /events/:id/registrations
router.get("/events/:id/registrations", requireAuth, requireRole("organizer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const regs = await db
    .select({
      id: registrationsTable.id,
      eventId: registrationsTable.eventId,
      userId: registrationsTable.userId,
      status: registrationsTable.status,
      registeredAt: registrationsTable.registeredAt,
      user: {
        id: usersTable.id,
        email: usersTable.email,
        name: usersTable.name,
        role: usersTable.role,
        major: usersTable.major,
        year: usersTable.year,
        interests: usersTable.interests,
        skills: usersTable.skills,
        careerGoals: usersTable.careerGoals,
        organizationName: usersTable.organizationName,
        contactInfo: usersTable.contactInfo,
        eventTypes: usersTable.eventTypes,
        createdAt: usersTable.createdAt,
      },
    })
    .from(registrationsTable)
    .leftJoin(usersTable, eq(registrationsTable.userId, usersTable.id))
    .where(eq(registrationsTable.eventId, id));

  res.json(regs);
});

export default router;
