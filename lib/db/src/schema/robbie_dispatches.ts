import { pgTable, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const robbieDispatchesTable = pgTable("robbie_dispatches", {
  dispatchId:    text("dispatch_id").primaryKey(),
  planId:        text("plan_id").notNull(),
  actionId:      text("action_id").notNull(),
  gateRequestId: text("gate_request_id"),
  approvalId:    text("approval_id"),
  dispatchedAt:  timestamp("dispatched_at", { withTimezone: true }).notNull(),
  carrier:       text("carrier").notNull(),
  trackingRef:   text("tracking_ref").notNull(),
  vehicleId:     text("vehicle_id"),
  payload:       jsonb("payload").$type<Record<string, unknown>>(),
  createdAt:     timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRobbieDispatchSchema = createInsertSchema(robbieDispatchesTable).omit({ createdAt: true });
export type InsertRobbieDispatch = z.infer<typeof insertRobbieDispatchSchema>;
export type RobbieDispatch = typeof robbieDispatchesTable.$inferSelect;
