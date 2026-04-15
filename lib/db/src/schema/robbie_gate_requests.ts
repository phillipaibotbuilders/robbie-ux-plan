import { pgTable, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const robbieGateRequestsTable = pgTable("robbie_gate_requests", {
  gateRequestId: text("gate_request_id").primaryKey(),
  planId:        text("plan_id").notNull(),
  actionId:      text("action_id").notNull(),
  requestedAt:   timestamp("requested_at", { withTimezone: true }).notNull(),
  requestedBy:   text("requested_by").notNull(),
  gateType:      text("gate_type").notNull(),
  payload:       jsonb("payload").notNull().$type<Record<string, unknown>>(),
  createdAt:     timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRobbieGateRequestSchema = createInsertSchema(robbieGateRequestsTable).omit({ createdAt: true });
export type InsertRobbieGateRequest = z.infer<typeof insertRobbieGateRequestSchema>;
export type RobbieGateRequest = typeof robbieGateRequestsTable.$inferSelect;
