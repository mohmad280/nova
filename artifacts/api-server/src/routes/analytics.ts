import { Router, type IRouter } from "express";
import { eq, and, desc, sql, avg } from "drizzle-orm";
import { db, eventsTable, registrationsTable, attendanceTable, usersTable, feedbackTable } from "@workspace/db";
import { requireAuth, requireRole } from "../middlewares/requireAuth";

const router: IRouter = Router();

// GET /analytics/organizer
router.get("/analytics/organizer", requireAuth, requireRole("organizer", "admin"), async (req, res): Promise<void> => {
  const organizerId = req.user!.userId;

  const [totals] = await db
    .select({
      totalEvents: sql<number>`cast(count(*) as int)`,
    })
    .from(eventsTable)
    .where(eq(eventsTable.organizerId, organizerId));

  const [regTotals] = await db
    .select({ totalRegistrations: sql<number>`cast(count(*) as int)` })
    .from(registrationsTable)
    .leftJoin(eventsTable, eq(registrationsTable.eventId, eventsTable.id))
    .where(and(eq(eventsTable.organizerId, organizerId), eq(registrationsTable.status, "registered")));

  const [attTotals] = await db
    .select({ totalAttended: sql<number>`cast(count(*) as int)` })
    .from(attendanceTable)
    .leftJoin(eventsTable, eq(attendanceTable.eventId, eventsTable.id))
    .where(eq(eventsTable.organizerId, organizerId));

  const [ratingResult] = await db
    .select({ avg: avg(feedbackTable.rating) })
    .from(feedbackTable)
    .leftJoin(eventsTable, eq(feedbackTable.eventId, eventsTable.id))
    .where(eq(eventsTable.organizerId, organizerId));

  const rate = regTotals.totalRegistrations > 0
    ? (attTotals.totalAttended / regTotals.totalRegistrations) * 100
    : 0;

  const eventsByStatus = await db
    .select({
      status: eventsTable.status,
      count: sql<number>`cast(count(*) as int)`,
    })
    .from(eventsTable)
    .where(eq(eventsTable.organizerId, organizerId))
    .groupBy(eventsTable.status);

  const recentEvents = await db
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
    })
    .from(eventsTable)
    .where(eq(eventsTable.organizerId, organizerId))
    .orderBy(desc(eventsTable.createdAt))
    .limit(5);

  res.json({
    totalEvents: totals.totalEvents,
    totalRegistrations: regTotals.totalRegistrations,
    averageAttendanceRate: Math.round(rate * 10) / 10,
    averageRating: ratingResult.avg ? parseFloat(String(ratingResult.avg)) : 0,
    eventsByStatus,
    recentEvents: recentEvents.map(e => ({ ...e, organizerName: null, registrationCount: 0, averageRating: null })),
  });
});

// GET /analytics/admin
router.get("/analytics/admin", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const [eventTotals] = await db
    .select({ totalEvents: sql<number>`cast(count(*) as int)` })
    .from(eventsTable);

  const [studentCount] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(usersTable)
    .where(eq(usersTable.role, "student"));

  const [organizerCount] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(usersTable)
    .where(eq(usersTable.role, "organizer"));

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
    .limit(8);

  const topOrganizers = await db
    .select({
      organizerName: usersTable.name,
      eventCount: sql<number>`cast(count(distinct ${eventsTable.id}) as int)`,
      averageRating: avg(feedbackTable.rating),
    })
    .from(usersTable)
    .leftJoin(eventsTable, eq(usersTable.id, eventsTable.organizerId))
    .leftJoin(feedbackTable, eq(eventsTable.id, feedbackTable.eventId))
    .where(eq(usersTable.role, "organizer"))
    .groupBy(usersTable.name)
    .orderBy(desc(sql`count(distinct ${eventsTable.id})`))
    .limit(5);

  // Monthly activity (last 6 months)
  const monthlyActivity = await db
    .select({
      month: sql<string>`to_char(${eventsTable.createdAt}, 'YYYY-MM')`,
      events: sql<number>`cast(count(distinct ${eventsTable.id}) as int)`,
      registrations: sql<number>`cast(count(distinct ${registrationsTable.id}) as int)`,
    })
    .from(eventsTable)
    .leftJoin(registrationsTable, eq(eventsTable.id, registrationsTable.eventId))
    .where(sql`${eventsTable.createdAt} > now() - interval '6 months'`)
    .groupBy(sql`to_char(${eventsTable.createdAt}, 'YYYY-MM')`)
    .orderBy(sql`to_char(${eventsTable.createdAt}, 'YYYY-MM')`);

  res.json({
    totalEvents: eventTotals.totalEvents,
    totalStudents: studentCount.count,
    totalOrganizers: organizerCount.count,
    totalRegistrations: regTotals.totalRegistrations,
    overallAttendanceRate: Math.round(rate * 10) / 10,
    topFields,
    topOrganizers: topOrganizers.map(o => ({
      ...o,
      averageRating: o.averageRating ? parseFloat(String(o.averageRating)) : 0,
    })),
    monthlyActivity,
  });
});

// GET /analytics/student
router.get("/analytics/student", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const [regTotals] = await db
    .select({ totalRegistered: sql<number>`cast(count(*) as int)` })
    .from(registrationsTable)
    .where(and(eq(registrationsTable.userId, userId), eq(registrationsTable.status, "registered")));

  const [attTotals] = await db
    .select({ totalAttended: sql<number>`cast(count(*) as int)` })
    .from(attendanceTable)
    .where(eq(attendanceTable.userId, userId));

  const rate = regTotals.totalRegistered > 0
    ? (attTotals.totalAttended / regTotals.totalRegistered) * 100
    : 0;

  const topFields = await db
    .select({ field: eventsTable.field, count: sql<number>`cast(count(*) as int)` })
    .from(registrationsTable)
    .leftJoin(eventsTable, eq(registrationsTable.eventId, eventsTable.id))
    .where(eq(registrationsTable.userId, userId))
    .groupBy(eventsTable.field)
    .orderBy(desc(sql`count(*)`))
    .limit(5);

  const recentActivity = await db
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
    .orderBy(desc(registrationsTable.registeredAt))
    .limit(5);

  res.json({
    totalRegistered: regTotals.totalRegistered,
    totalAttended: attTotals.totalAttended,
    attendanceRate: Math.round(rate * 10) / 10,
    topFields,
    recentActivity: recentActivity.map(r => ({
      ...r,
      event: r.event ? { ...r.event, organizerName: null, registrationCount: 0, averageRating: null } : null,
    })),
  });
});

export default router;
