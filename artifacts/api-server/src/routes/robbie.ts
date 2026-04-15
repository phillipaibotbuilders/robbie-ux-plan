import { Router } from "express";
import type { Request, Response } from "express";
import { GetOperatorStateParams } from "@workspace/api-zod";

const router = Router();

const fixtureState = (planId: string) => ({
  plan_id: planId,
  organisation: "Meridian Logistics Group",
  lane_type: "FREIGHT_APPROVAL",
  outcome_path: "STANDARD_DISPATCH",
  diagnostic_version: "v2.4.1",
  system_state: "RUNNING",
  chain_integrity_status: "DEGRADED",
  chain_trace: [
    {
      action_id: "act-001",
      gate_request: {
        requested_at: "2026-04-14T08:12:00Z",
        requested_by: "system.scheduler",
        gate_type: "FREIGHT_GATE",
        payload: {
          shipment_id: "SHP-88421",
          origin: "Hamburg",
          destination: "Rotterdam",
          weight_kg: 14200,
          priority: "HIGH",
        },
      },
      approval: {
        approved_at: "2026-04-14T08:14:33Z",
        approved_by: "operator.jensen@meridian.com",
        method: "MANUAL",
        signature: "sig_a1b2c3d4",
      },
      dispatch: {
        dispatched_at: "2026-04-14T08:16:00Z",
        carrier: "NordFreight GmbH",
        tracking_ref: "NF-20240414-881",
        vehicle_id: "VH-4421",
      },
      escalation: null,
      chain_status: "VALID",
      anomalies: [],
    },
    {
      action_id: "act-002",
      gate_request: {
        requested_at: "2026-04-14T09:02:00Z",
        requested_by: "system.scheduler",
        gate_type: "CUSTOMS_GATE",
        payload: {
          shipment_id: "SHP-88422",
          origin: "Antwerp",
          destination: "Oslo",
          hs_code: "8471.30",
          declared_value_eur: 88500,
        },
      },
      approval: null,
      dispatch: {
        dispatched_at: "2026-04-14T09:04:12Z",
        carrier: "ScandLine Freight",
        tracking_ref: "SLF-20240414-002",
        vehicle_id: "VH-1188",
      },
      escalation: null,
      chain_status: "BROKEN",
      anomalies: ["missing_approval", "orphaned_dispatch"],
    },
    {
      action_id: "act-003",
      gate_request: {
        requested_at: "2026-04-14T09:45:00Z",
        requested_by: "operator.chen@meridian.com",
        gate_type: "FREIGHT_GATE",
        payload: {
          shipment_id: "SHP-88423",
          origin: "Bremen",
          destination: "Gdansk",
          weight_kg: 6700,
          priority: "STANDARD",
        },
      },
      approval: {
        approved_at: "2026-04-14T09:47:20Z",
        approved_by: "operator.chen@meridian.com",
        method: "MANUAL",
        signature: "sig_f5e6g7h8",
      },
      dispatch: {
        dispatched_at: "2026-04-14T09:49:00Z",
        carrier: "BalticFreight AS",
        tracking_ref: "BF-20240414-223",
        vehicle_id: "VH-0042",
      },
      escalation: null,
      chain_status: "VALID",
      anomalies: [],
    },
    {
      action_id: "act-004",
      gate_request: {
        requested_at: "2026-04-14T10:22:00Z",
        requested_by: "system.auto-router",
        gate_type: "FREIGHT_GATE",
        payload: {
          shipment_id: "SHP-88424",
          origin: "Felixstowe",
          destination: "Dublin",
          weight_kg: 9100,
          priority: "URGENT",
        },
      },
      approval: {
        approved_at: "2026-04-14T10:24:00Z",
        approved_by: "operator.walsh@meridian.com",
        method: "DIGITAL",
        signature: "sig_k9l0m1n2",
      },
      dispatch: {
        dispatched_at: "2026-04-14T10:25:45Z",
        carrier: "IrishSea Lines",
        tracking_ref: "ISL-20240414-009",
        vehicle_id: "VH-7730",
      },
      escalation: {
        escalation_id: "esc-004-a",
        reason: "DUPLICATE_DISPATCH_DETECTED",
        secondary_dispatch_ref: "ISL-20240414-009-DUP",
        triggered_at: "2026-04-14T10:26:01Z",
      },
      chain_status: "PARTIAL",
      anomalies: ["duplicate_dispatch"],
    },
  ],
  event_stream: [
    {
      timestamp: "2026-04-14T08:12:00Z",
      event_type: "GATE_REQUEST_CREATED",
      object_type: "GateRequest",
      object_id: "gr-act-001",
      payload: {
        action_id: "act-001",
        gate_type: "FREIGHT_GATE",
        shipment_id: "SHP-88421",
        requested_by: "system.scheduler",
      },
    },
    {
      timestamp: "2026-04-14T08:14:33Z",
      event_type: "APPROVAL_GRANTED",
      object_type: "Approval",
      object_id: "apv-act-001",
      payload: {
        action_id: "act-001",
        approved_by: "operator.jensen@meridian.com",
        method: "MANUAL",
        latency_ms: 153000,
      },
    },
    {
      timestamp: "2026-04-14T08:16:00Z",
      event_type: "DISPATCH_ISSUED",
      object_type: "Dispatch",
      object_id: "dsp-act-001",
      payload: {
        action_id: "act-001",
        carrier: "NordFreight GmbH",
        tracking_ref: "NF-20240414-881",
      },
    },
    {
      timestamp: "2026-04-14T09:02:00Z",
      event_type: "GATE_REQUEST_CREATED",
      object_type: "GateRequest",
      object_id: "gr-act-002",
      payload: {
        action_id: "act-002",
        gate_type: "CUSTOMS_GATE",
        shipment_id: "SHP-88422",
        requested_by: "system.scheduler",
      },
    },
    {
      timestamp: "2026-04-14T09:04:12Z",
      event_type: "DISPATCH_ISSUED",
      object_type: "Dispatch",
      object_id: "dsp-act-002",
      payload: {
        action_id: "act-002",
        carrier: "ScandLine Freight",
        tracking_ref: "SLF-20240414-002",
        warning: "NO_PRIOR_APPROVAL_FOUND",
      },
    },
    {
      timestamp: "2026-04-14T09:04:13Z",
      event_type: "ANOMALY_DETECTED",
      object_type: "AnomalyRecord",
      object_id: "anm-act-002-a",
      payload: {
        action_id: "act-002",
        anomaly_type: "missing_approval",
        severity: "CRITICAL",
        description: "Dispatch issued with no preceding approval record in chain",
      },
    },
    {
      timestamp: "2026-04-14T09:04:14Z",
      event_type: "ANOMALY_DETECTED",
      object_type: "AnomalyRecord",
      object_id: "anm-act-002-b",
      payload: {
        action_id: "act-002",
        anomaly_type: "orphaned_dispatch",
        severity: "HIGH",
        description: "Dispatch has no gate request ancestor in current plan scope",
      },
    },
    {
      timestamp: "2026-04-14T09:45:00Z",
      event_type: "GATE_REQUEST_CREATED",
      object_type: "GateRequest",
      object_id: "gr-act-003",
      payload: {
        action_id: "act-003",
        gate_type: "FREIGHT_GATE",
        shipment_id: "SHP-88423",
        requested_by: "operator.chen@meridian.com",
      },
    },
    {
      timestamp: "2026-04-14T09:47:20Z",
      event_type: "APPROVAL_GRANTED",
      object_type: "Approval",
      object_id: "apv-act-003",
      payload: {
        action_id: "act-003",
        approved_by: "operator.chen@meridian.com",
        method: "MANUAL",
        latency_ms: 140000,
      },
    },
    {
      timestamp: "2026-04-14T09:49:00Z",
      event_type: "DISPATCH_ISSUED",
      object_type: "Dispatch",
      object_id: "dsp-act-003",
      payload: {
        action_id: "act-003",
        carrier: "BalticFreight AS",
        tracking_ref: "BF-20240414-223",
      },
    },
    {
      timestamp: "2026-04-14T10:22:00Z",
      event_type: "GATE_REQUEST_CREATED",
      object_type: "GateRequest",
      object_id: "gr-act-004",
      payload: {
        action_id: "act-004",
        gate_type: "FREIGHT_GATE",
        shipment_id: "SHP-88424",
        requested_by: "system.auto-router",
        priority: "URGENT",
      },
    },
    {
      timestamp: "2026-04-14T10:24:00Z",
      event_type: "APPROVAL_GRANTED",
      object_type: "Approval",
      object_id: "apv-act-004",
      payload: {
        action_id: "act-004",
        approved_by: "operator.walsh@meridian.com",
        method: "DIGITAL",
        latency_ms: 120000,
      },
    },
    {
      timestamp: "2026-04-14T10:25:45Z",
      event_type: "DISPATCH_ISSUED",
      object_type: "Dispatch",
      object_id: "dsp-act-004",
      payload: {
        action_id: "act-004",
        carrier: "IrishSea Lines",
        tracking_ref: "ISL-20240414-009",
      },
    },
    {
      timestamp: "2026-04-14T10:26:01Z",
      event_type: "ANOMALY_DETECTED",
      object_type: "AnomalyRecord",
      object_id: "anm-act-004-a",
      payload: {
        action_id: "act-004",
        anomaly_type: "duplicate_dispatch",
        severity: "HIGH",
        duplicate_ref: "ISL-20240414-009-DUP",
        description: "Dispatch reference ISL-20240414-009 appeared twice in dispatch log within 16 seconds",
      },
    },
    {
      timestamp: "2026-04-14T10:26:02Z",
      event_type: "ESCALATION_TRIGGERED",
      object_type: "Escalation",
      object_id: "esc-004-a",
      payload: {
        action_id: "act-004",
        escalation_id: "esc-004-a",
        trigger_type: "DUPLICATE_DISPATCH",
        assigned_to: "ops-team@meridian.com",
      },
    },
  ],
  escalations: [
    {
      escalation_id: "esc-002-a",
      severity: "CRITICAL",
      trigger_type: "MISSING_APPROVAL",
      payload: {
        action_id: "act-002",
        shipment_id: "SHP-88422",
        carrier: "ScandLine Freight",
        tracking_ref: "SLF-20240414-002",
        description: "Dispatch SLF-20240414-002 was issued without any approval record. Customs gate breach suspected.",
        triggered_at: "2026-04-14T09:04:13Z",
        auto_halted: false,
      },
      status: "OPEN",
    },
    {
      escalation_id: "esc-002-b",
      severity: "HIGH",
      trigger_type: "ORPHANED_DISPATCH",
      payload: {
        action_id: "act-002",
        shipment_id: "SHP-88422",
        description: "Dispatch act-002 has no traceable gate request in the current plan scope. Chain ancestry is broken.",
        triggered_at: "2026-04-14T09:04:14Z",
        orphan_since: "2026-04-14T09:04:12Z",
      },
      status: "ACKNOWLEDGED",
    },
    {
      escalation_id: "esc-004-a",
      severity: "HIGH",
      trigger_type: "DUPLICATE_DISPATCH",
      payload: {
        action_id: "act-004",
        shipment_id: "SHP-88424",
        primary_ref: "ISL-20240414-009",
        duplicate_ref: "ISL-20240414-009-DUP",
        delta_seconds: 16,
        description: "Two dispatch records issued to IrishSea Lines for the same shipment within 16 seconds.",
        triggered_at: "2026-04-14T10:26:01Z",
      },
      status: "OPEN",
    },
  ],
});

router.get("/operator-state/:planId", (req: Request, res: Response) => {
  const parsed = GetOperatorStateParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: { code: "INVALID_PARAMS", message: "Invalid planId" } });
    return;
  }

  const { planId } = parsed.data;

  if (!planId || planId.trim() === "") {
    res.status(404).json({ error: { code: "NOT_FOUND", message: `Plan ${planId} not found` } });
    return;
  }

  res.json(fixtureState(planId));
});

export default router;
