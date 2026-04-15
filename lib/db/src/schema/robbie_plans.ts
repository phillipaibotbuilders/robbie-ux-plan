import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const robbiePlansTable = pgTable("robbie_plans", {
  planId:            text("plan_id").primaryKey(),
  organisation:      text("organisation").notNull(),
  laneType:          text("lane_type").notNull(),
  outcomePath:       text("outcome_path").notNull(),
  diagnosticVersion: text("diagnostic_version").notNull(),
  systemState:       text("system_state").notNull(),
  createdAt:         timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:         timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRobbiePlanSchema = createInsertSchema(robbiePlansTable).omit({ createdAt: true, updatedAt: true });
export type InsertRobbiePlan = z.infer<typeof insertRobbiePlanSchema>;
export type RobbiePlan = typeof robbiePlansTable.$inferSelect;
