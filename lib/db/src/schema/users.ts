import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  role: text("role", { enum: ["student", "organizer", "admin"] }).notNull().default("student"),
  // Student fields
  major: text("major"),
  year: integer("year"),
  interests: text("interests"),
  skills: text("skills"),
  careerGoals: text("career_goals"),
  // Organizer fields
  organizationName: text("organization_name"),
  contactInfo: text("contact_info"),
  eventTypes: text("event_types"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
