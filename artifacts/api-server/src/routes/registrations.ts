import { Router, type IRouter } from "express";
import { eq, and, desc, sql } from "drizzle-orm";
import { db, registrationsTable, eventsTable, usersTable, notificationsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

// POST /registrations
router.post("/registrations", requireAuth, async (req, res): Promise<void> => {
  const { eventId } = req.body;
  if (!eventId) { res.status(400).json({ error: "eventId required" }); return; }

  const userId = req.user!.userId;
  const eventIdNum = Number(eventId);

  // Check existing registration
  const [existing] = await db
    .select()
    .from(registrationsTable)
    .where(and(
      eq(registrationsTable.eventId, eventIdNum),
      eq(registrationsTable.userId, userId),
    ));

  if (existing && existing.status !== "cancelled") {
    res.status(409).json({ error: "Already registered" });
    return;
  }

  // Get event capacity
  const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, eventIdNum));
  if (!event) { res.status(404).json({ error: "Event not found" }); return; }

  const [countResult] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(registrationsTable)
    .where(and(
      eq(registrationsTable.eventId, eventIdNum),
      eq(registrationsTable.status, "registered"),
    ));

  const status = countResult.count >= event.capacity ? "waiting" : "registered";

  let reg;
  if (existing && existing.status === "cancelled") {
    [reg] = await db
      .update(registrationsTable)
      .set({ status })
      .where(eq(registrationsTable.id, existing.id))
      .returning();
  } else {
    [reg] = await db
      .insert(registrationsTable)
      .values({ eventId: eventIdNum, userId, status })
      .returning();
  }

  // Send notification
  await db.insert(notificationsTable).values({
    userId,
    message: `You have successfully registered for "${event.title}"`,
    type: "registration",
    eventId: eventIdNum,
  });

  res.status(201).json(reg);
});

// GET /registrations/my
router.get("/registrations/my", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const regs = await db
    .select({
      id: registrationsTable.id,
      eventId: registrationsTable.eventId,
      userId: registrationsTable.userId,
      status: registrationsTable.status,
      registeredAt: registrationsTable.registeredAt,
      event: {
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
      },
    })
    .from(registrationsTable)
    .leftJoin(eventsTable, eq(registrationsTable.eventId, eventsTable.id))
    .where(eq(registrationsTable.userId, userId))
    .orderBy(desc(registrationsTable.registeredAt));

  res.json(regs.map(r => ({
    ...r,
    event: r.event ? { ...r.event, organizerName: null, registrationCount: 0, averageRating: null } : null,
  })));
});

// PUT /registrations/:id/cancel
router.put("/registrations/:id/cancel", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [reg] = await db.select().from(registrationsTable).where(eq(registrationsTable.id, id));
  if (!reg) { res.status(404).json({ error: "Registration not found" }); return; }
  if (reg.userId !== req.user!.userId) { res.status(403).json({ error: "Forbidden" }); return; }

  const [updated] = await db
    .update(registrationsTable)
    .set({ status: "cancelled" })
    .where(eq(registrationsTable.id, id))
    .returning();

  // Promote waiting list if applicable
  const [nextWaiting] = await db
    .select()
    .from(registrationsTable)
    .where(and(
      eq(registrationsTable.eventId, reg.eventId),
      eq(registrationsTable.status, "waiting"),
    ))
    .orderBy(registrationsTable.registeredAt)
    .limit(1);

  if (nextWaiting) {
    await db.update(registrationsTable).set({ status: "registered" }).where(eq(registrationsTable.id, nextWaiting.id));
    const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, reg.eventId));
    if (event) {
      await db.insert(notificationsTable).values({
        userId: nextWaiting.userId,
        message: `A spot opened up! You are now registered for "${event.title}"`,
        type: "registration",
        eventId: reg.eventId,
      });
    }
  }

  res.json(updated);
});

export default router;
