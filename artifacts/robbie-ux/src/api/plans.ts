import { vortexFetch } from "./vortex-client";
import type { PlanState } from "@workspace/api-client-react";

/**
 * Fetch current plan state from Vortex.
 * Returns PlanState including available_actions — sourced exclusively from Vortex response.
 */
export async function getPlan(planId: string): Promise<PlanState> {
  return vortexFetch<PlanState>(`/plans/${encodeURIComponent(planId)}`);
}

/**
 * Submit an action intent to Vortex.
 * Body contains only action_type and optional note — no actor_id, no plan_id, no enrichment.
 * Returns updated PlanState from Vortex.
 */
export async function submitAction(
  planId: string,
  action_type: string,
  note?: string,
): Promise<PlanState> {
  const body: { action_type: string; note?: string } = { action_type };
  if (note !== undefined && note.trim() !== "") {
    body.note = note;
  }

  return vortexFetch<PlanState>(`/plans/${encodeURIComponent(planId)}/actions`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}
