import { pgTable, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const robbieApprovalsTable = pgTable("robbie_approvals", {
  approvalId:     text("approval_id").primaryKey(),
  planId:         text("plan_id").notNull(),
  actionId:       text("action_id").notNull(),
  gateRequestId:  text("gate_request_id"),
  approvedAt:     timestamp("approved_at", { withTimezone: true }).notNull(),
  approvedBy:     text("approved_by").notNull(),
  method:         text("method").notNull(),
  signature:      text("signature"),
  payload:        jsonb("payload").$type<Record<string, unknown>>(),
  createdAt:      timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRobbieApprovalSchema = createInsertSchema(robbieApprovalsTable).omit({ createdAt: true });
export type InsertRobbieApproval = z.infer<typeof insertRobbieApprovalSchema>;
export type RobbieApproval = typeof robbieApprovalsTable.$inferSelect;
