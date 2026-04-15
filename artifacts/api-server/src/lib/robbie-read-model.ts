import { eq } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  robbiePlansTable,
  robbieGateRequestsTable,
  robbieApprovalsTable,
  robbieDispatchesTable,
  robbieEscalationsTable,
  robbieOperationalEventsTable,
} from "@workspace/db";

export type AnomalyType = "orphaned_dispatch" | "missing_approval" | "duplicate_dispatch";
export type ChainStatus = "VALID" | "BROKEN" | "PARTIAL";
export type ChainIntegrityStatus = "OK" | "DEGRADED" | "BROKEN";

export interface ChainAction {
  action_id: string;
  gate_request: Record<string, unknown>;
  approval: Record<string, unknown> | null;
  dispatch: Record<string, unknown> | null;
  escalation: Record<string, unknown> | null;
  chain_status: ChainStatus;
  anomalies: AnomalyType[];
}

export interface EventStreamEntry {
  timestamp: string;
  event_type: string;
  object_type: string;
  object_id: string;
  payload: Record<string, unknown>;
}

export interface EscalationEntry {
  escalation_id: string;
  severity: string;
  trigger_type: string;
  payload: Record<string, unknown>;
  status: string;
}

export interface OperatorStateReadModel {
  plan_id: string;
  organisation: string;
  lane_type: string;
  outcome_path: string;
  diagnostic_version: string;
  system_state: string;
  chain_integrity_status: ChainIntegrityStatus;
  chain_trace: ChainAction[];
  event_stream: EventStreamEntry[];
  escalations: EscalationEntry[];
}

/**
 * Derive chain status for a single action from its linked records.
 *
 * VALID   — gate_request + approval + dispatch all present, no anomalies
 * PARTIAL — gate_request + approval present but dispatch anomaly (duplicate), or dispatch present with approval but anomaly
 * BROKEN  — dispatch with no approval, or orphaned dispatch (no gate_request linkage)
 */
function deriveChainStatus(anomalies: AnomalyType[]): ChainStatus {
  if (anomalies.includes("missing_approval") || anomalies.includes("orphaned_dispatch")) {
    return "BROKEN";
  }
  if (anomalies.includes("duplicate_dispatch")) {
    return "PARTIAL";
  }
  return "VALID";
}

/**
 * Derive anomalies for an action-type context given its linked chain objects.
 * Grouping is by (plan_id, action_type) using authoritative object linkage.
 * No canonical action-level surrogate key exists in Phase 0.
 *
 * missing_approval  — dispatch object exists but no approval object is linked to this action-type context
 * orphaned_dispatch — dispatch object exists but its own gate_request_id FK is null
 *                     (FK-level check; independent of whether any gate_request object exists for this action-type context)
 * duplicate_dispatch — more than one dispatch object is linked to this action-type context
 */
function deriveAnomalies(opts: {
  hasApproval: boolean;
  dispatchCount: number;
  dispatchMissingGateRequestFk: boolean;
}): AnomalyType[] {
  const anomalies: AnomalyType[] = [];
  if (opts.dispatchCount > 0 && !opts.hasApproval) {
    anomalies.push("missing_approval");
  }
  if (opts.dispatchCount > 0 && opts.dispatchMissingGateRequestFk) {
    anomalies.push("orphaned_dispatch");
  }
  if (opts.dispatchCount > 1) {
    anomalies.push("duplicate_dispatch");
  }
  return anomalies;
}

/**
 * Derive chain_integrity_status from the full set of action chain statuses.
 *
 * OK       — all actions are VALID
 * DEGRADED — at least one PARTIAL, no BROKEN
 * BROKEN   — at least one BROKEN
 */
function deriveIntegrityStatus(actions: ChainAction[]): ChainIntegrityStatus {
  if (actions.some((a) => a.chain_status === "BROKEN")) return "BROKEN";
  if (actions.some((a) => a.chain_status === "PARTIAL")) return "DEGRADED";
  return "OK";
}

export async function buildOperatorState(planId: string): Promise<OperatorStateReadModel | null> {
  // 1. Fetch the plan — if not found, return null (caller sends 404)
  const [plan] = await db
    .select()
    .from(robbiePlansTable)
    .where(eq(robbiePlansTable.planId, planId));

  if (!plan) return null;

  // 2. Fetch all records for this plan in parallel
  const [gateRequests, approvals, allDispatches, escalations, rawEvents] = await Promise.all([
    db.select().from(robbieGateRequestsTable).where(eq(robbieGateRequestsTable.planId, planId)),
    db.select().from(robbieApprovalsTable).where(eq(robbieApprovalsTable.planId, planId)),
    db.select().from(robbieDispatchesTable).where(eq(robbieDispatchesTable.planId, planId)),
    db.select().from(robbieEscalationsTable).where(eq(robbieEscalationsTable.planId, planId)),
    db
      .select()
      .from(robbieOperationalEventsTable)
      .where(eq(robbieOperationalEventsTable.planId, planId))
      .orderBy(robbieOperationalEventsTable.occurredAt),
  ]);

  // 3. Build lookup maps keyed by action_type (the action_id column carries the action-type value;
  //    no canonical action-level surrogate key exists in Phase 0 — grouping is by (plan_id, action_type)
  //    using authoritative object linkage across gate_request, approval, dispatch, and escalation objects).
  const gateByAction = new Map(gateRequests.map((g) => [g.actionId, g]));
  const approvalByAction = new Map(approvals.map((a) => [a.actionId, a]));
  const dispatchesByAction = new Map<string, typeof allDispatches>();
  for (const d of allDispatches) {
    const existing = dispatchesByAction.get(d.actionId) ?? [];
    existing.push(d);
    dispatchesByAction.set(d.actionId, existing);
  }
  const escalationByAction = new Map(
    escalations
      .filter((e) => e.actionId != null)
      .map((e) => [e.actionId!, e]),
  );

  // 4. Collect all unique action-type contexts across all record types,
  //    preserving gate_request insertion order as the primary sequence.
  //    Any action-type contexts appearing only in approvals or dispatches are appended.
  const actionIds: string[] = [];
  const seen = new Set<string>();

  for (const g of gateRequests) {
    if (!seen.has(g.actionId)) { seen.add(g.actionId); actionIds.push(g.actionId); }
  }
  for (const a of approvals) {
    if (!seen.has(a.actionId)) { seen.add(a.actionId); actionIds.push(a.actionId); }
  }
  for (const d of allDispatches) {
    if (!seen.has(d.actionId)) { seen.add(d.actionId); actionIds.push(d.actionId); }
  }

  // 5. Compose chain_trace: one entry per action-type context, derived from authoritative
  //    object linkage across gate_request, approval, dispatch, and escalation objects.
  const chainTrace: ChainAction[] = actionIds.map((actionId) => {
    const gate = gateByAction.get(actionId);
    const approval = approvalByAction.get(actionId);
    const dispatches = dispatchesByAction.get(actionId) ?? [];
    const escalation = escalationByAction.get(actionId);

    // orphaned_dispatch: check FK on the dispatch record itself (gate_request_id FK null),
    //    not merely whether a gate_request object exists for this action-type context
    const dispatchMissingGateRequestFk =
      dispatches.length > 0 && dispatches[0].gateRequestId == null;

    const anomalies = deriveAnomalies({
      hasApproval: approval != null,
      dispatchCount: dispatches.length,
      dispatchMissingGateRequestFk,
    });

    const chainStatus = deriveChainStatus(anomalies);

    // Represent dispatch as the first record; if duplicate, include both in payload
    let dispatchRecord: Record<string, unknown> | null = null;
    if (dispatches.length === 1) {
      const d = dispatches[0];
      dispatchRecord = {
        dispatch_id: d.dispatchId,
        dispatched_at: d.dispatchedAt,
        carrier: d.carrier,
        tracking_ref: d.trackingRef,
        vehicle_id: d.vehicleId,
        ...(d.payload ?? {}),
      };
    } else if (dispatches.length > 1) {
      dispatchRecord = {
        primary: {
          dispatch_id: dispatches[0].dispatchId,
          dispatched_at: dispatches[0].dispatchedAt,
          carrier: dispatches[0].carrier,
          tracking_ref: dispatches[0].trackingRef,
        },
        duplicate_count: dispatches.length - 1,
        duplicates: dispatches.slice(1).map((d) => ({
          dispatch_id: d.dispatchId,
          dispatched_at: d.dispatchedAt,
          tracking_ref: d.trackingRef,
        })),
      };
    }

    return {
      action_id: actionId,
      gate_request: gate
        ? {
            gate_request_id: gate.gateRequestId,
            requested_at: gate.requestedAt,
            requested_by: gate.requestedBy,
            gate_type: gate.gateType,
            payload: gate.payload,
          }
        : {},
      approval: approval
        ? {
            approval_id: approval.approvalId,
            approved_at: approval.approvedAt,
            approved_by: approval.approvedBy,
            method: approval.method,
            signature: approval.signature,
            ...(approval.payload ?? {}),
          }
        : null,
      dispatch: dispatchRecord,
      escalation: escalation
        ? {
            escalation_id: escalation.escalationId,
            severity: escalation.severity,
            trigger_type: escalation.triggerType,
            status: escalation.status,
            triggered_at: escalation.triggeredAt,
            payload: escalation.payload,
          }
        : null,
      chain_status: chainStatus,
      anomalies,
    };
  });

  // 6. Derive chain_integrity_status from composed chain
  const chainIntegrityStatus = deriveIntegrityStatus(chainTrace);

  // 7. Map event stream from robbie_operational_events
  const eventStream: EventStreamEntry[] = rawEvents.map((e) => ({
    timestamp: e.occurredAt.toISOString(),
    event_type: e.eventType,
    object_type: e.objectType,
    object_id: e.objectId,
    payload: e.payload,
  }));

  // 8. Map escalations from robbie_escalations
  const escalationEntries: EscalationEntry[] = escalations.map((e) => ({
    escalation_id: e.escalationId,
    severity: e.severity,
    trigger_type: e.triggerType,
    payload: e.payload,
    status: e.status,
  }));

  return {
    plan_id: plan.planId,
    organisation: plan.organisation,
    lane_type: plan.laneType,
    outcome_path: plan.outcomePath,
    diagnostic_version: plan.diagnosticVersion,
    system_state: plan.systemState,
    chain_integrity_status: chainIntegrityStatus,
    chain_trace: chainTrace,
    event_stream: eventStream,
    escalations: escalationEntries,
  };
}
