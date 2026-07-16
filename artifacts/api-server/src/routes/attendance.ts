import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, attendanceTable, registrationsTable } from "@workspace/db";
import { requireAuth, requireRole } from "../middlewares/requireAuth";

const router: IRouter = Router();

// POST /attendance/:eventId/checkin
router.post("/attendance/:eventId/checkin", requireAuth, requireRole("organizer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.eventId) ? req.params.eventId[0] : req.params.eventId;
  const eventId = parseInt(raw, 10);
  if (isNaN(eventId)) { res.status(400).json({ error: "Invalid eventId" }); return; }

  const { userId, method } = req.body;
  if (!userId || !method) { res.status(400).json({ error: "userId and method required" }); return; }

  const userIdNum = Number(userId);

  // Check already checked in
  const [existing] = await db
    .select()
    .from(attendanceTable)
    .where(and(eq(attendanceTable.eventId, eventId), eq(attendanceTable.userId, userIdNum)));

  if (existing) {
    res.status(409).json({ error: "Already checked in" });
    return;
  }

  const [attendance] = await db
    .insert(attendanceTable)
    .values({ eventId, userId: userIdNum, method })
    .returning();

  res.status(201).json(attendance);
});

// GET /attendance/:eventId/report
router.get("/attendance/:eventId/report", requireAuth, requireRole("organizer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.eventId) ? req.params.eventId[0] : req.params.eventId;
  const eventId = parseInt(raw, 10);
  if (isNaN(eventId)) { res.status(400).json({ error: "Invalid eventId" }); return; }

  const [regCount] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(registrationsTable)
    .where(and(eq(registrationsTable.eventId, eventId), eq(registrationsTable.status, "registered")));

  const attendees = await db
    .select()
    .from(attendanceTable)
    .where(eq(attendanceTable.eventId, eventId));

  const totalRegistered = regCount.count;
  const totalAttended = attendees.length;
  const attendanceRate = totalRegistered > 0 ? Math.round((totalAttended / totalRegistered) * 1000) / 10 : 0;

  res.json({ eventId, totalRegistered, totalAttended, attendanceRate, attendees });
});

export default router;
