import { pgTable, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const robbieEscalationsTable = pgTable("robbie_escalations", {
  escalationId: text("escalation_id").primaryKey(),
  planId:       text("plan_id").notNull(),
  actionId:     text("action_id"),
  severity:     text("severity").notNull(),
  triggerType:  text("trigger_type").notNull(),
  payload:      jsonb("payload").notNull().$type<Record<string, unknown>>(),
  status:       text("status").notNull().default("OPEN"),
  triggeredAt:  timestamp("triggered_at", { withTimezone: true }).notNull(),
  createdAt:    timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:    timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRobbieEscalationSchema = createInsertSchema(robbieEscalationsTable).omit({ createdAt: true, updatedAt: true });
export type InsertRobbieEscalation = z.infer<typeof insertRobbieEscalationSchema>;
export type RobbieEscalation = typeof robbieEscalationsTable.$inferSelect;
