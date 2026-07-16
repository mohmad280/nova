import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, feedbackTable, usersTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

// POST /feedback
router.post("/feedback", requireAuth, async (req, res): Promise<void> => {
  const { eventId, rating, comment, suggestions } = req.body;
  if (!eventId || !rating) { res.status(400).json({ error: "eventId and rating required" }); return; }
  const ratingNum = Number(rating);
  if (ratingNum < 1 || ratingNum > 5) { res.status(400).json({ error: "Rating must be 1-5" }); return; }

  const [feedback] = await db
    .insert(feedbackTable)
    .values({
      eventId: Number(eventId),
      userId: req.user!.userId,
      rating: ratingNum,
      comment: comment ?? null,
      suggestions: suggestions ?? null,
    })
    .returning();

  const [user] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, req.user!.userId));
  res.status(201).json({ ...feedback, userName: user?.name ?? null });
});

// GET /feedback/event/:eventId
router.get("/feedback/event/:eventId", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.eventId) ? req.params.eventId[0] : req.params.eventId;
  const eventId = parseInt(raw, 10);
  if (isNaN(eventId)) { res.status(400).json({ error: "Invalid eventId" }); return; }

  const feedbacks = await db
    .select({
      id: feedbackTable.id,
      eventId: feedbackTable.eventId,
      userId: feedbackTable.userId,
      rating: feedbackTable.rating,
      comment: feedbackTable.comment,
      suggestions: feedbackTable.suggestions,
      createdAt: feedbackTable.createdAt,
      userName: usersTable.name,
    })
    .from(feedbackTable)
    .leftJoin(usersTable, eq(feedbackTable.userId, usersTable.id))
    .where(eq(feedbackTable.eventId, eventId));

  res.json(feedbacks);
});

export default router;
