import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, notificationsTable, registrationsTable } from "@workspace/db";
import { requireAuth, requireRole } from "../middlewares/requireAuth";

const router: IRouter = Router();

// GET /notifications/my
router.get("/notifications/my", requireAuth, async (req, res): Promise<void> => {
  const notifications = await db
    .select()
    .from(notificationsTable)
    .where(eq(notificationsTable.userId, req.user!.userId))
    .orderBy(desc(notificationsTable.createdAt))
    .limit(50);

  res.json(notifications);
});

// PUT /notifications/:id/read
router.put("/notifications/:id/read", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [updated] = await db
    .update(notificationsTable)
    .set({ read: true })
    .where(eq(notificationsTable.id, id))
    .returning();

  if (!updated) { res.status(404).json({ error: "Notification not found" }); return; }
  res.json(updated);
});

// POST /notifications/event/:eventId/send
router.post("/notifications/event/:eventId/send", requireAuth, requireRole("organizer", "admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.eventId) ? req.params.eventId[0] : req.params.eventId;
  const eventId = parseInt(raw, 10);
  if (isNaN(eventId)) { res.status(400).json({ error: "Invalid eventId" }); return; }

  const { message, type } = req.body;
  if (!message || !type) { res.status(400).json({ error: "message and type required" }); return; }

  const registrations = await db
    .select({ userId: registrationsTable.userId })
    .from(registrationsTable)
    .where(eq(registrationsTable.eventId, eventId));

  const inserts = registrations.map(r => ({
    userId: r.userId,
    message,
    type: type as "event_update" | "reminder",
    eventId,
  }));

  if (inserts.length > 0) {
    await db.insert(notificationsTable).values(inserts);
  }

  res.json({ sent: true, count: inserts.length });
});

export default router;
