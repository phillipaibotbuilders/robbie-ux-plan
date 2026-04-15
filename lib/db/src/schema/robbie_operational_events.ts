import { pgTable, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const robbieOperationalEventsTable = pgTable("robbie_operational_events", {
  eventId:     text("event_id").primaryKey(),
  planId:      text("plan_id").notNull(),
  occurredAt:  timestamp("occurred_at", { withTimezone: true }).notNull(),
  eventType:   text("event_type").notNull(),
  objectType:  text("object_type").notNull(),
  objectId:    text("object_id").notNull(),
  payload:     jsonb("payload").notNull().$type<Record<string, unknown>>(),
  createdAt:   timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRobbieOperationalEventSchema = createInsertSchema(robbieOperationalEventsTable).omit({ createdAt: true });
export type InsertRobbieOperationalEvent = z.infer<typeof insertRobbieOperationalEventSchema>;
export type RobbieOperationalEvent = typeof robbieOperationalEventsTable.$inferSelect;
