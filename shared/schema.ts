import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, json, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const applications = pgTable("applications", {
  id: varchar("id").primaryKey(),
  displayId: varchar("display_id").notNull(),
  name: text("name").notNull(),
  type: varchar("type").notNull(),
  changeField: text("change_field"),
  date: varchar("date").notNull(),
  days: integer("days").default(0),
  status: varchar("status").notNull().default("Pending"),
  priority: varchar("priority").default("High"),
  documents: json("documents").default([]),
  fieldChanges: json("field_changes").default([]),
  cardInfo: json("card_info"),
  deliveryInfo: json("delivery_info"),
  transactionInfo: json("transaction_info"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertApplicationSchema = createInsertSchema(applications).omit({
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type Application = typeof applications.$inferSelect;
