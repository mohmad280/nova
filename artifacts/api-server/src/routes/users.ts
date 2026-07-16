import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { requireAuth, requireRole } from "../middlewares/requireAuth";

const router: IRouter = Router();

// GET /users — admin only, list all users
router.get("/users", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const users = await db
    .select({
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
    })
    .from(usersTable)
    .orderBy(desc(usersTable.createdAt));

  res.json(users);
});

export default router;
