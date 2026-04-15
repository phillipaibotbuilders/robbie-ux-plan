import { eq } from "drizzle-orm";
import { db } from "@workspace/db";
import { robbiePlansTable, robbieGateRequestsTable } from "@workspace/db";

export interface PlanLineItem {
  action_type_context: string;
  gate_type: string;
  requested_at: string;
  requested_by: string;
  payload: Record<string, unknown>;
}

export interface PlanState {
  plan_id: string;
  title: string;
  status: string;
  lane_type: string;
  outcome_path: string;
  diagnostic_version: string;
  line_items: PlanLineItem[];
  available_actions: string[];
}

/**
 * Derive available_actions from plan system_state.
 * Authority for this list lives in Vortex (here). Frontend renders whatever is returned.
 */
function deriveAvailableActions(systemState: string): string[] {
  switch (systemState) {
    case "RUNNING":
      return ["ACKNOWLEDGE", "FLAG_FOR_REVIEW", "REQUEST_HALT"];
    case "PAUSED":
      return ["RESUME", "ESCALATE", "TERMINATE"];
    case "HALTED":
      return ["ESCALATE", "TERMINATE"];
    case "COMPLETE":
      return ["ACKNOWLEDGE"];
    default:
      return [];
  }
}

export async function buildPlanState(planId: string): Promise<PlanState | null> {
  const [plan] = await db
    .select()
    .from(robbiePlansTable)
    .where(eq(robbiePlansTable.planId, planId));

  if (!plan) return null;

  const gateRequests = await db
    .select()
    .from(robbieGateRequestsTable)
    .where(eq(robbieGateRequestsTable.planId, planId));

  const line_items: PlanLineItem[] = gateRequests.map((g) => ({
    action_type_context: g.actionId,
    gate_type: g.gateType,
    requested_at: g.requestedAt.toISOString(),
    requested_by: g.requestedBy,
    payload: (g.payload ?? {}) as Record<string, unknown>,
  }));

  return {
    plan_id: plan.planId,
    title: plan.organisation,
    status: plan.systemState,
    lane_type: plan.laneType,
    outcome_path: plan.outcomePath,
    diagnostic_version: plan.diagnosticVersion,
    line_items,
    available_actions: deriveAvailableActions(plan.systemState),
  };
}
