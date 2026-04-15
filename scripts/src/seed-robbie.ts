/**
 * Seed script for Robbie runtime tables.
 *
 * Creates two plans:
 *   plan-healthy  — four actions, all VALID chains, no anomalies
 *   plan-degraded — four actions with real BROKEN and PARTIAL anomalies:
 *                   act-B002: dispatch with no approval (missing_approval + orphaned_dispatch)
 *                   act-B004: duplicate dispatch (duplicate_dispatch)
 *
 * Run: pnpm --filter @workspace/scripts run seed-robbie
 */

import { db } from "@workspace/db";
import {
  robbiePlansTable,
  robbieGateRequestsTable,
  robbieApprovalsTable,
  robbieDispatchesTable,
  robbieEscalationsTable,
  robbieOperationalEventsTable,
} from "@workspace/db";

async function truncate() {
  await db.delete(robbieOperationalEventsTable);
  await db.delete(robbieEscalationsTable);
  await db.delete(robbieDispatchesTable);
  await db.delete(robbieApprovalsTable);
  await db.delete(robbieGateRequestsTable);
  await db.delete(robbiePlansTable);
}

async function seedHealthyPlan() {
  const planId = "plan-healthy";

  await db.insert(robbiePlansTable).values({
    planId,
    organisation:      "Meridian Logistics Group",
    laneType:          "FREIGHT_APPROVAL",
    outcomePath:       "STANDARD_DISPATCH",
    diagnosticVersion: "v2.4.1",
    systemState:       "RUNNING",
  });

  // Act A001
  await db.insert(robbieGateRequestsTable).values({
    gateRequestId: "gr-A001",
    planId,
    actionId:      "act-A001",
    requestedAt:   new Date("2026-04-14T08:12:00Z"),
    requestedBy:   "system.scheduler",
    gateType:      "FREIGHT_GATE",
    payload:       { shipment_id: "SHP-88421", origin: "Hamburg", destination: "Rotterdam", weight_kg: 14200, priority: "HIGH" },
  });
  await db.insert(robbieApprovalsTable).values({
    approvalId:    "apv-A001",
    planId,
    actionId:      "act-A001",
    gateRequestId: "gr-A001",
    approvedAt:    new Date("2026-04-14T08:14:33Z"),
    approvedBy:    "operator.jensen@meridian.com",
    method:        "MANUAL",
    signature:     "sig_a1b2c3d4",
    payload:       {},
  });
  await db.insert(robbieDispatchesTable).values({
    dispatchId:    "dsp-A001",
    planId,
    actionId:      "act-A001",
    gateRequestId: "gr-A001",
    approvalId:    "apv-A001",
    dispatchedAt:  new Date("2026-04-14T08:16:00Z"),
    carrier:       "NordFreight GmbH",
    trackingRef:   "NF-20240414-881",
    vehicleId:     "VH-4421",
    payload:       {},
  });

  // Act A002
  await db.insert(robbieGateRequestsTable).values({
    gateRequestId: "gr-A002",
    planId,
    actionId:      "act-A002",
    requestedAt:   new Date("2026-04-14T09:02:00Z"),
    requestedBy:   "operator.chen@meridian.com",
    gateType:      "CUSTOMS_GATE",
    payload:       { shipment_id: "SHP-88422", origin: "Antwerp", destination: "Oslo", hs_code: "8471.30", declared_value_eur: 88500 },
  });
  await db.insert(robbieApprovalsTable).values({
    approvalId:    "apv-A002",
    planId,
    actionId:      "act-A002",
    gateRequestId: "gr-A002",
    approvedAt:    new Date("2026-04-14T09:06:00Z"),
    approvedBy:    "operator.chen@meridian.com",
    method:        "DIGITAL",
    signature:     "sig_e5f6g7h8",
    payload:       {},
  });
  await db.insert(robbieDispatchesTable).values({
    dispatchId:    "dsp-A002",
    planId,
    actionId:      "act-A002",
    gateRequestId: "gr-A002",
    approvalId:    "apv-A002",
    dispatchedAt:  new Date("2026-04-14T09:08:00Z"),
    carrier:       "ScandLine Freight",
    trackingRef:   "SLF-20240414-002",
    vehicleId:     "VH-1188",
    payload:       {},
  });

  // Act A003
  await db.insert(robbieGateRequestsTable).values({
    gateRequestId: "gr-A003",
    planId,
    actionId:      "act-A003",
    requestedAt:   new Date("2026-04-14T10:00:00Z"),
    requestedBy:   "system.auto-router",
    gateType:      "FREIGHT_GATE",
    payload:       { shipment_id: "SHP-88423", origin: "Bremen", destination: "Gdansk", weight_kg: 6700, priority: "STANDARD" },
  });
  await db.insert(robbieApprovalsTable).values({
    approvalId:    "apv-A003",
    planId,
    actionId:      "act-A003",
    gateRequestId: "gr-A003",
    approvedAt:    new Date("2026-04-14T10:04:00Z"),
    approvedBy:    "operator.walsh@meridian.com",
    method:        "MANUAL",
    signature:     "sig_i9j0k1l2",
    payload:       {},
  });
  await db.insert(robbieDispatchesTable).values({
    dispatchId:    "dsp-A003",
    planId,
    actionId:      "act-A003",
    gateRequestId: "gr-A003",
    approvalId:    "apv-A003",
    dispatchedAt:  new Date("2026-04-14T10:06:30Z"),
    carrier:       "BalticFreight AS",
    trackingRef:   "BF-20240414-223",
    vehicleId:     "VH-0042",
    payload:       {},
  });

  // Act A004
  await db.insert(robbieGateRequestsTable).values({
    gateRequestId: "gr-A004",
    planId,
    actionId:      "act-A004",
    requestedAt:   new Date("2026-04-14T11:10:00Z"),
    requestedBy:   "system.scheduler",
    gateType:      "FREIGHT_GATE",
    payload:       { shipment_id: "SHP-88424", origin: "Felixstowe", destination: "Dublin", weight_kg: 9100, priority: "URGENT" },
  });
  await db.insert(robbieApprovalsTable).values({
    approvalId:    "apv-A004",
    planId,
    actionId:      "act-A004",
    gateRequestId: "gr-A004",
    approvedAt:    new Date("2026-04-14T11:12:00Z"),
    approvedBy:    "operator.jensen@meridian.com",
    method:        "DIGITAL",
    signature:     "sig_m3n4o5p6",
    payload:       {},
  });
  await db.insert(robbieDispatchesTable).values({
    dispatchId:    "dsp-A004",
    planId,
    actionId:      "act-A004",
    gateRequestId: "gr-A004",
    approvalId:    "apv-A004",
    dispatchedAt:  new Date("2026-04-14T11:14:00Z"),
    carrier:       "IrishSea Lines",
    trackingRef:   "ISL-20240414-009",
    vehicleId:     "VH-7730",
    payload:       {},
  });

  // Operational events for healthy plan (chronological)
  await db.insert(robbieOperationalEventsTable).values([
    { eventId: "evt-A001-gr", planId, occurredAt: new Date("2026-04-14T08:12:00Z"), eventType: "GATE_REQUEST_CREATED", objectType: "GateRequest", objectId: "gr-A001", payload: { action_id: "act-A001", gate_type: "FREIGHT_GATE", shipment_id: "SHP-88421" } },
    { eventId: "evt-A001-apv", planId, occurredAt: new Date("2026-04-14T08:14:33Z"), eventType: "APPROVAL_GRANTED", objectType: "Approval", objectId: "apv-A001", payload: { action_id: "act-A001", approved_by: "operator.jensen@meridian.com", method: "MANUAL" } },
    { eventId: "evt-A001-dsp", planId, occurredAt: new Date("2026-04-14T08:16:00Z"), eventType: "DISPATCH_ISSUED", objectType: "Dispatch", objectId: "dsp-A001", payload: { action_id: "act-A001", carrier: "NordFreight GmbH", tracking_ref: "NF-20240414-881" } },
    { eventId: "evt-A002-gr", planId, occurredAt: new Date("2026-04-14T09:02:00Z"), eventType: "GATE_REQUEST_CREATED", objectType: "GateRequest", objectId: "gr-A002", payload: { action_id: "act-A002", gate_type: "CUSTOMS_GATE", shipment_id: "SHP-88422" } },
    { eventId: "evt-A002-apv", planId, occurredAt: new Date("2026-04-14T09:06:00Z"), eventType: "APPROVAL_GRANTED", objectType: "Approval", objectId: "apv-A002", payload: { action_id: "act-A002", approved_by: "operator.chen@meridian.com", method: "DIGITAL" } },
    { eventId: "evt-A002-dsp", planId, occurredAt: new Date("2026-04-14T09:08:00Z"), eventType: "DISPATCH_ISSUED", objectType: "Dispatch", objectId: "dsp-A002", payload: { action_id: "act-A002", carrier: "ScandLine Freight", tracking_ref: "SLF-20240414-002" } },
    { eventId: "evt-A003-gr", planId, occurredAt: new Date("2026-04-14T10:00:00Z"), eventType: "GATE_REQUEST_CREATED", objectType: "GateRequest", objectId: "gr-A003", payload: { action_id: "act-A003", gate_type: "FREIGHT_GATE", shipment_id: "SHP-88423" } },
    { eventId: "evt-A003-apv", planId, occurredAt: new Date("2026-04-14T10:04:00Z"), eventType: "APPROVAL_GRANTED", objectType: "Approval", objectId: "apv-A003", payload: { action_id: "act-A003", approved_by: "operator.walsh@meridian.com", method: "MANUAL" } },
    { eventId: "evt-A003-dsp", planId, occurredAt: new Date("2026-04-14T10:06:30Z"), eventType: "DISPATCH_ISSUED", objectType: "Dispatch", objectId: "dsp-A003", payload: { action_id: "act-A003", carrier: "BalticFreight AS", tracking_ref: "BF-20240414-223" } },
    { eventId: "evt-A004-gr", planId, occurredAt: new Date("2026-04-14T11:10:00Z"), eventType: "GATE_REQUEST_CREATED", objectType: "GateRequest", objectId: "gr-A004", payload: { action_id: "act-A004", gate_type: "FREIGHT_GATE", shipment_id: "SHP-88424" } },
    { eventId: "evt-A004-apv", planId, occurredAt: new Date("2026-04-14T11:12:00Z"), eventType: "APPROVAL_GRANTED", objectType: "Approval", objectId: "apv-A004", payload: { action_id: "act-A004", approved_by: "operator.jensen@meridian.com", method: "DIGITAL" } },
    { eventId: "evt-A004-dsp", planId, occurredAt: new Date("2026-04-14T11:14:00Z"), eventType: "DISPATCH_ISSUED", objectType: "Dispatch", objectId: "dsp-A004", payload: { action_id: "act-A004", carrier: "IrishSea Lines", tracking_ref: "ISL-20240414-009" } },
  ]);

  console.log("  plan-healthy: seeded");
}

async function seedDegradedPlan() {
  const planId = "plan-degraded";

  await db.insert(robbiePlansTable).values({
    planId,
    organisation:      "Meridian Logistics Group",
    laneType:          "FREIGHT_APPROVAL",
    outcomePath:       "STANDARD_DISPATCH",
    diagnosticVersion: "v2.4.1",
    systemState:       "RUNNING",
  });

  // Act B001 — VALID chain
  await db.insert(robbieGateRequestsTable).values({
    gateRequestId: "gr-B001",
    planId,
    actionId:      "act-B001",
    requestedAt:   new Date("2026-04-14T08:12:00Z"),
    requestedBy:   "system.scheduler",
    gateType:      "FREIGHT_GATE",
    payload:       { shipment_id: "SHP-99001", origin: "Hamburg", destination: "Rotterdam", weight_kg: 14200, priority: "HIGH" },
  });
  await db.insert(robbieApprovalsTable).values({
    approvalId:    "apv-B001",
    planId,
    actionId:      "act-B001",
    gateRequestId: "gr-B001",
    approvedAt:    new Date("2026-04-14T08:14:33Z"),
    approvedBy:    "operator.jensen@meridian.com",
    method:        "MANUAL",
    signature:     "sig_b1b2b3b4",
    payload:       {},
  });
  await db.insert(robbieDispatchesTable).values({
    dispatchId:    "dsp-B001",
    planId,
    actionId:      "act-B001",
    gateRequestId: "gr-B001",
    approvalId:    "apv-B001",
    dispatchedAt:  new Date("2026-04-14T08:16:00Z"),
    carrier:       "NordFreight GmbH",
    trackingRef:   "NF-20240414-991",
    vehicleId:     "VH-4421",
    payload:       {},
  });

  // Act B002 — BROKEN: dispatch issued, no approval record, no gate_request linkage preserved
  // gate_request record exists but dispatch has no approval_id and no gate_request_id
  await db.insert(robbieGateRequestsTable).values({
    gateRequestId: "gr-B002",
    planId,
    actionId:      "act-B002",
    requestedAt:   new Date("2026-04-14T09:02:00Z"),
    requestedBy:   "system.scheduler",
    gateType:      "CUSTOMS_GATE",
    payload:       { shipment_id: "SHP-99002", origin: "Antwerp", destination: "Oslo", hs_code: "8471.30", declared_value_eur: 88500 },
  });
  // No approval inserted for act-B002 — intentional gap
  await db.insert(robbieDispatchesTable).values({
    dispatchId:    "dsp-B002",
    planId,
    actionId:      "act-B002",
    gateRequestId: null,      // orphaned — no gate_request linkage in dispatch record
    approvalId:    null,      // no approval
    dispatchedAt:  new Date("2026-04-14T09:04:12Z"),
    carrier:       "ScandLine Freight",
    trackingRef:   "SLF-20240414-992",
    vehicleId:     "VH-1188",
    payload:       { warning: "NO_PRIOR_APPROVAL_FOUND" },
  });

  // Escalations for act-B002
  await db.insert(robbieEscalationsTable).values([
    {
      escalationId: "esc-B002-a",
      planId,
      actionId:     "act-B002",
      severity:     "CRITICAL",
      triggerType:  "MISSING_APPROVAL",
      triggeredAt:  new Date("2026-04-14T09:04:13Z"),
      status:       "OPEN",
      payload:      {
        action_id:    "act-B002",
        shipment_id:  "SHP-99002",
        carrier:      "ScandLine Freight",
        tracking_ref: "SLF-20240414-992",
        description:  "Dispatch SLF-20240414-992 was issued without any approval record. Customs gate breach suspected.",
        triggered_at: "2026-04-14T09:04:13Z",
        auto_halted:  false,
      },
    },
    {
      escalationId: "esc-B002-b",
      planId,
      actionId:     "act-B002",
      severity:     "HIGH",
      triggerType:  "ORPHANED_DISPATCH",
      triggeredAt:  new Date("2026-04-14T09:04:14Z"),
      status:       "ACKNOWLEDGED",
      payload:      {
        action_id:    "act-B002",
        shipment_id:  "SHP-99002",
        description:  "Dispatch act-B002 has no gate_request linkage in dispatch record. Chain ancestry broken.",
        orphan_since: "2026-04-14T09:04:12Z",
      },
    },
  ]);

  // Act B003 — VALID chain
  await db.insert(robbieGateRequestsTable).values({
    gateRequestId: "gr-B003",
    planId,
    actionId:      "act-B003",
    requestedAt:   new Date("2026-04-14T09:45:00Z"),
    requestedBy:   "operator.chen@meridian.com",
    gateType:      "FREIGHT_GATE",
    payload:       { shipment_id: "SHP-99003", origin: "Bremen", destination: "Gdansk", weight_kg: 6700, priority: "STANDARD" },
  });
  await db.insert(robbieApprovalsTable).values({
    approvalId:    "apv-B003",
    planId,
    actionId:      "act-B003",
    gateRequestId: "gr-B003",
    approvedAt:    new Date("2026-04-14T09:47:20Z"),
    approvedBy:    "operator.chen@meridian.com",
    method:        "MANUAL",
    signature:     "sig_b5b6b7b8",
    payload:       {},
  });
  await db.insert(robbieDispatchesTable).values({
    dispatchId:    "dsp-B003",
    planId,
    actionId:      "act-B003",
    gateRequestId: "gr-B003",
    approvalId:    "apv-B003",
    dispatchedAt:  new Date("2026-04-14T09:49:00Z"),
    carrier:       "BalticFreight AS",
    trackingRef:   "BF-20240414-993",
    vehicleId:     "VH-0042",
    payload:       {},
  });

  // Act B004 — PARTIAL: duplicate dispatch (two records for same action_id)
  await db.insert(robbieGateRequestsTable).values({
    gateRequestId: "gr-B004",
    planId,
    actionId:      "act-B004",
    requestedAt:   new Date("2026-04-14T10:22:00Z"),
    requestedBy:   "system.auto-router",
    gateType:      "FREIGHT_GATE",
    payload:       { shipment_id: "SHP-99004", origin: "Felixstowe", destination: "Dublin", weight_kg: 9100, priority: "URGENT" },
  });
  await db.insert(robbieApprovalsTable).values({
    approvalId:    "apv-B004",
    planId,
    actionId:      "act-B004",
    gateRequestId: "gr-B004",
    approvedAt:    new Date("2026-04-14T10:24:00Z"),
    approvedBy:    "operator.walsh@meridian.com",
    method:        "DIGITAL",
    signature:     "sig_b9b0c1c2",
    payload:       {},
  });
  // Two dispatches for same action_id — this is the duplicate_dispatch anomaly
  await db.insert(robbieDispatchesTable).values([
    {
      dispatchId:    "dsp-B004-primary",
      planId,
      actionId:      "act-B004",
      gateRequestId: "gr-B004",
      approvalId:    "apv-B004",
      dispatchedAt:  new Date("2026-04-14T10:25:45Z"),
      carrier:       "IrishSea Lines",
      trackingRef:   "ISL-20240414-994",
      vehicleId:     "VH-7730",
      payload:       {},
    },
    {
      dispatchId:    "dsp-B004-duplicate",
      planId,
      actionId:      "act-B004",
      gateRequestId: "gr-B004",
      approvalId:    "apv-B004",
      dispatchedAt:  new Date("2026-04-14T10:26:01Z"),
      carrier:       "IrishSea Lines",
      trackingRef:   "ISL-20240414-994-DUP",
      vehicleId:     "VH-7730",
      payload:       { note: "DUPLICATE — issued 16 seconds after primary" },
    },
  ]);

  // Escalation for act-B004 duplicate dispatch
  await db.insert(robbieEscalationsTable).values({
    escalationId: "esc-B004-a",
    planId,
    actionId:     "act-B004",
    severity:     "HIGH",
    triggerType:  "DUPLICATE_DISPATCH",
    triggeredAt:  new Date("2026-04-14T10:26:02Z"),
    status:       "OPEN",
    payload:      {
      action_id:     "act-B004",
      shipment_id:   "SHP-99004",
      primary_ref:   "ISL-20240414-994",
      duplicate_ref: "ISL-20240414-994-DUP",
      delta_seconds: 16,
      description:   "Two dispatch records issued to IrishSea Lines for SHP-99004 within 16 seconds.",
    },
  });

  // Operational events for degraded plan (chronological)
  await db.insert(robbieOperationalEventsTable).values([
    { eventId: "evt-B001-gr", planId, occurredAt: new Date("2026-04-14T08:12:00Z"), eventType: "GATE_REQUEST_CREATED", objectType: "GateRequest", objectId: "gr-B001", payload: { action_id: "act-B001", gate_type: "FREIGHT_GATE", shipment_id: "SHP-99001" } },
    { eventId: "evt-B001-apv", planId, occurredAt: new Date("2026-04-14T08:14:33Z"), eventType: "APPROVAL_GRANTED", objectType: "Approval", objectId: "apv-B001", payload: { action_id: "act-B001", approved_by: "operator.jensen@meridian.com" } },
    { eventId: "evt-B001-dsp", planId, occurredAt: new Date("2026-04-14T08:16:00Z"), eventType: "DISPATCH_ISSUED", objectType: "Dispatch", objectId: "dsp-B001", payload: { action_id: "act-B001", carrier: "NordFreight GmbH", tracking_ref: "NF-20240414-991" } },
    { eventId: "evt-B002-gr", planId, occurredAt: new Date("2026-04-14T09:02:00Z"), eventType: "GATE_REQUEST_CREATED", objectType: "GateRequest", objectId: "gr-B002", payload: { action_id: "act-B002", gate_type: "CUSTOMS_GATE", shipment_id: "SHP-99002" } },
    { eventId: "evt-B002-dsp", planId, occurredAt: new Date("2026-04-14T09:04:12Z"), eventType: "DISPATCH_ISSUED", objectType: "Dispatch", objectId: "dsp-B002", payload: { action_id: "act-B002", carrier: "ScandLine Freight", tracking_ref: "SLF-20240414-992", warning: "NO_PRIOR_APPROVAL_FOUND" } },
    { eventId: "evt-B002-anm-a", planId, occurredAt: new Date("2026-04-14T09:04:13Z"), eventType: "ANOMALY_DETECTED", objectType: "AnomalyRecord", objectId: "anm-B002-a", payload: { action_id: "act-B002", anomaly_type: "missing_approval", severity: "CRITICAL", description: "Dispatch issued with no preceding approval record" } },
    { eventId: "evt-B002-anm-b", planId, occurredAt: new Date("2026-04-14T09:04:14Z"), eventType: "ANOMALY_DETECTED", objectType: "AnomalyRecord", objectId: "anm-B002-b", payload: { action_id: "act-B002", anomaly_type: "orphaned_dispatch", severity: "HIGH", description: "Dispatch has no gate_request linkage in dispatch record" } },
    { eventId: "evt-B002-esc-a", planId, occurredAt: new Date("2026-04-14T09:04:13Z"), eventType: "ESCALATION_TRIGGERED", objectType: "Escalation", objectId: "esc-B002-a", payload: { action_id: "act-B002", trigger_type: "MISSING_APPROVAL", severity: "CRITICAL" } },
    { eventId: "evt-B002-esc-b", planId, occurredAt: new Date("2026-04-14T09:04:14Z"), eventType: "ESCALATION_TRIGGERED", objectType: "Escalation", objectId: "esc-B002-b", payload: { action_id: "act-B002", trigger_type: "ORPHANED_DISPATCH", severity: "HIGH" } },
    { eventId: "evt-B003-gr", planId, occurredAt: new Date("2026-04-14T09:45:00Z"), eventType: "GATE_REQUEST_CREATED", objectType: "GateRequest", objectId: "gr-B003", payload: { action_id: "act-B003", gate_type: "FREIGHT_GATE", shipment_id: "SHP-99003" } },
    { eventId: "evt-B003-apv", planId, occurredAt: new Date("2026-04-14T09:47:20Z"), eventType: "APPROVAL_GRANTED", objectType: "Approval", objectId: "apv-B003", payload: { action_id: "act-B003", approved_by: "operator.chen@meridian.com" } },
    { eventId: "evt-B003-dsp", planId, occurredAt: new Date("2026-04-14T09:49:00Z"), eventType: "DISPATCH_ISSUED", objectType: "Dispatch", objectId: "dsp-B003", payload: { action_id: "act-B003", carrier: "BalticFreight AS", tracking_ref: "BF-20240414-993" } },
    { eventId: "evt-B004-gr", planId, occurredAt: new Date("2026-04-14T10:22:00Z"), eventType: "GATE_REQUEST_CREATED", objectType: "GateRequest", objectId: "gr-B004", payload: { action_id: "act-B004", gate_type: "FREIGHT_GATE", shipment_id: "SHP-99004", priority: "URGENT" } },
    { eventId: "evt-B004-apv", planId, occurredAt: new Date("2026-04-14T10:24:00Z"), eventType: "APPROVAL_GRANTED", objectType: "Approval", objectId: "apv-B004", payload: { action_id: "act-B004", approved_by: "operator.walsh@meridian.com" } },
    { eventId: "evt-B004-dsp", planId, occurredAt: new Date("2026-04-14T10:25:45Z"), eventType: "DISPATCH_ISSUED", objectType: "Dispatch", objectId: "dsp-B004-primary", payload: { action_id: "act-B004", carrier: "IrishSea Lines", tracking_ref: "ISL-20240414-994" } },
    { eventId: "evt-B004-dup", planId, occurredAt: new Date("2026-04-14T10:26:01Z"), eventType: "DISPATCH_ISSUED", objectType: "Dispatch", objectId: "dsp-B004-duplicate", payload: { action_id: "act-B004", carrier: "IrishSea Lines", tracking_ref: "ISL-20240414-994-DUP", note: "DUPLICATE" } },
    { eventId: "evt-B004-anm", planId, occurredAt: new Date("2026-04-14T10:26:02Z"), eventType: "ANOMALY_DETECTED", objectType: "AnomalyRecord", objectId: "anm-B004-a", payload: { action_id: "act-B004", anomaly_type: "duplicate_dispatch", severity: "HIGH", primary_ref: "ISL-20240414-994", duplicate_ref: "ISL-20240414-994-DUP", delta_seconds: 16 } },
    { eventId: "evt-B004-esc", planId, occurredAt: new Date("2026-04-14T10:26:02Z"), eventType: "ESCALATION_TRIGGERED", objectType: "Escalation", objectId: "esc-B004-a", payload: { action_id: "act-B004", trigger_type: "DUPLICATE_DISPATCH", severity: "HIGH" } },
  ]);

  console.log("  plan-degraded: seeded");
}

async function main() {
  console.log("Truncating existing Robbie data...");
  await truncate();
  console.log("Seeding...");
  await seedHealthyPlan();
  await seedDegradedPlan();
  console.log("Done.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
