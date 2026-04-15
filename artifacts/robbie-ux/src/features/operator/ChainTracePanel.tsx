import { useState } from "react";
import type { ChainAction } from "@workspace/api-client-react";
import { StatusPill } from "./StatusPill";
import { ChevronDown, ChevronRight, AlertTriangle, AlertCircle } from "lucide-react";

interface Props {
  actions: ChainAction[];
}

const ANOMALY_LABELS: Record<string, string> = {
  orphaned_dispatch:  "Orphaned Dispatch",
  missing_approval:   "Missing Approval",
  duplicate_dispatch: "Duplicate Dispatch",
};

const ANOMALY_COLORS: Record<string, string> = {
  orphaned_dispatch:  "var(--status-broken)",
  missing_approval:   "var(--status-broken)",
  duplicate_dispatch: "var(--status-partial)",
};

function JsonBlock({ data, label }: { data: Record<string, unknown> | null; label: string }) {
  const [open, setOpen] = useState(false);

  if (data === null) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs font-mono text-muted-foreground">{label}</span>
        <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">null</span>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
      >
        {open ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        {label}
        <span className="text-[10px] px-1 py-0.5 rounded bg-muted text-muted-foreground ml-1">
          {Object.keys(data).length} keys
        </span>
      </button>
      {open && (
        <pre className="mt-2 ml-4 p-3 rounded bg-muted text-xs font-mono text-foreground overflow-x-auto leading-relaxed border border-border">
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  );
}

function ActionRow({ action }: { action: ChainAction }) {
  const [expanded, setExpanded] = useState(false);
  const hasAnomalies = action.anomalies.length > 0;

  const isBroken  = action.chain_status === "BROKEN";
  const isPartial = action.chain_status === "PARTIAL";
  const isValid   = action.chain_status === "VALID";

  const leftBarColor =
    isBroken  ? "var(--status-broken)"   :
    isPartial ? "var(--status-partial)"  :
    "var(--status-ok-border)";

  const rowBg = isBroken
    ? "rgba(239,68,68,0.04)"
    : isPartial
      ? "rgba(249,115,22,0.03)"
      : "transparent";

  const borderColor =
    isBroken  ? "var(--status-broken-border)"  :
    isPartial ? "var(--status-partial-border)" :
    "var(--border)";

  return (
    <div
      className="rounded-lg border overflow-hidden"
      style={{ borderColor, backgroundColor: rowBg }}
    >
      {/* Coloured left-bar for non-valid rows */}
      <div className="flex">
        <div
          className="w-1 flex-shrink-0"
          style={{ backgroundColor: isValid ? "transparent" : leftBarColor }}
        />
        <div className="flex-1">
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.02] transition-colors"
          >
            <span className="flex-shrink-0">
              {expanded
                ? <ChevronDown className="w-4 h-4 text-muted-foreground" />
                : <ChevronRight className="w-4 h-4 text-muted-foreground" />
              }
            </span>

            {isBroken && (
              <AlertCircle className="w-4 h-4 flex-shrink-0" style={{ color: "var(--status-broken)" }} />
            )}

            <span
              className="font-mono text-sm font-medium flex-1"
              style={{ color: isBroken ? "var(--status-broken)" : isPartial ? "var(--status-partial)" : "hsl(var(--foreground))" }}
            >
              {action.action_id}
            </span>

            <div className="flex items-center gap-2 flex-wrap justify-end">
              {hasAnomalies && (
                <div className="flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" style={{ color: isBroken ? "var(--status-broken)" : "var(--status-partial)" }} />
                  <span className="text-xs font-mono" style={{ color: isBroken ? "var(--status-broken)" : "var(--status-partial)" }}>
                    {action.anomalies.length} anomal{action.anomalies.length === 1 ? "y" : "ies"}
                  </span>
                </div>
              )}
              <StatusPill status={action.chain_status} />
            </div>
          </button>

          {expanded && (
            <div className="border-t border-border px-4 py-4 space-y-5 bg-background/40">
              {hasAnomalies && (
                <div className="rounded-md border p-3 space-y-1.5"
                  style={{
                    borderColor: isBroken ? "var(--status-broken-border)" : "var(--status-partial-border)",
                    backgroundColor: isBroken ? "var(--status-broken-dim)" : "var(--status-partial-dim)",
                  }}
                >
                  <div className="flex items-center gap-1.5 mb-2">
                    <AlertTriangle className="w-3.5 h-3.5" style={{ color: isBroken ? "var(--status-broken)" : "var(--status-partial)" }} />
                    <span
                      className="text-xs font-semibold font-mono uppercase tracking-wider"
                      style={{ color: isBroken ? "var(--status-broken)" : "var(--status-partial)" }}
                    >
                      Anomalies Detected
                    </span>
                  </div>
                  {action.anomalies.map((anomaly) => (
                    <div key={anomaly} className="flex items-center gap-2">
                      <span
                        className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded border"
                        style={{
                          color: ANOMALY_COLORS[anomaly] ?? "var(--status-partial)",
                          borderColor: ANOMALY_COLORS[anomaly] ?? "var(--status-partial)",
                          backgroundColor: "transparent",
                        }}
                      >
                        {ANOMALY_LABELS[anomaly] ?? anomaly}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3">
                <JsonBlock data={action.gate_request as Record<string, unknown>} label="gate_request" />
                <JsonBlock data={action.approval as Record<string, unknown> | null} label="approval" />
                <JsonBlock data={action.dispatch as Record<string, unknown> | null} label="dispatch" />
                <JsonBlock data={action.escalation as Record<string, unknown> | null} label="escalation" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ChainTracePanel({ actions }: Props) {
  // Sort for display: BROKEN first, PARTIAL second, VALID last — no logic change to detection
  const sorted = [
    ...actions.filter(a => a.chain_status === "BROKEN"),
    ...actions.filter(a => a.chain_status === "PARTIAL"),
    ...actions.filter(a => a.chain_status === "VALID"),
  ];

  const counts = {
    valid:   actions.filter(a => a.chain_status === "VALID").length,
    partial: actions.filter(a => a.chain_status === "PARTIAL").length,
    broken:  actions.filter(a => a.chain_status === "BROKEN").length,
  };

  return (
    <section className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h2 className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
          B — Chain Trace
        </h2>
        <div className="flex items-center gap-3">
          {counts.broken > 0 && (
            <span className="text-xs font-mono font-semibold" style={{ color: "var(--status-broken)" }}>
              {counts.broken} BROKEN
            </span>
          )}
          {counts.partial > 0 && (
            <span className="text-xs font-mono" style={{ color: "var(--status-partial)" }}>
              {counts.partial} PARTIAL
            </span>
          )}
          {counts.valid > 0 && (
            <span className="text-xs font-mono" style={{ color: "var(--status-ok)" }}>
              {counts.valid} VALID
            </span>
          )}
          <span className="text-xs text-muted-foreground font-mono">
            {actions.length} actions
          </span>
        </div>
      </div>

      <div className="p-4 space-y-2">
        {sorted.map((action) => (
          <ActionRow key={action.action_id} action={action} />
        ))}
        {actions.length === 0 && (
          <p className="text-sm text-muted-foreground font-mono text-center py-6">
            No chain actions recorded.
          </p>
        )}
      </div>
    </section>
  );
}
