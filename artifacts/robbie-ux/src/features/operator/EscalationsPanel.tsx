import { useState } from "react";
import type { Escalation } from "@workspace/api-client-react";
import { StatusPill } from "./StatusPill";
import { ChevronDown, ChevronRight, Siren } from "lucide-react";

interface Props {
  escalations: Escalation[];
}

const SEVERITY_ACCENT: Record<string, string> = {
  CRITICAL: "var(--status-broken)",
  HIGH:     "var(--status-partial)",
  MEDIUM:   "var(--status-degraded)",
  LOW:      "var(--status-ok)",
};

const SEVERITY_DIM: Record<string, string> = {
  CRITICAL: "var(--status-broken-dim)",
  HIGH:     "var(--status-partial-dim)",
  MEDIUM:   "var(--status-degraded-dim)",
  LOW:      "var(--status-ok-dim)",
};

const SEVERITY_BORDER: Record<string, string> = {
  CRITICAL: "var(--status-broken-border)",
  HIGH:     "var(--status-partial-border)",
  MEDIUM:   "var(--status-degraded-border)",
  LOW:      "var(--status-ok-border)",
};

function EscalationRow({ esc }: { esc: Escalation }) {
  const [expanded, setExpanded] = useState(false);
  const accentColor = SEVERITY_ACCENT[esc.severity] ?? "var(--status-degraded)";
  const dimColor    = SEVERITY_DIM[esc.severity]    ?? "var(--status-degraded-dim)";
  const borderColor = SEVERITY_BORDER[esc.severity] ?? "var(--status-degraded-border)";

  return (
    <div
      className="rounded-lg border overflow-hidden"
      style={{ borderColor }}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors"
        style={{ backgroundColor: esc.status === "OPEN" ? dimColor : "transparent" }}
      >
        <span className="flex-shrink-0">
          {expanded
            ? <ChevronDown className="w-4 h-4 text-muted-foreground" />
            : <ChevronRight className="w-4 h-4 text-muted-foreground" />
          }
        </span>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-mono text-sm font-semibold" style={{ color: accentColor }}>
              {esc.escalation_id}
            </span>
            {esc.status === "OPEN" && (
              <Siren className="w-3.5 h-3.5 animate-pulse" style={{ color: accentColor }} />
            )}
          </div>
          <span className="text-xs font-mono text-muted-foreground">
            {esc.trigger_type}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <StatusPill status={esc.severity} size="sm" />
          <StatusPill status={esc.status} size="sm" />
        </div>
      </button>

      {expanded && (
        <div className="border-t px-4 py-4 bg-background/40 space-y-3" style={{ borderColor }}>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-mono text-muted-foreground block mb-0.5">
                Escalation ID
              </span>
              <span className="text-xs font-mono text-foreground">{esc.escalation_id}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-mono text-muted-foreground block mb-0.5">
                Trigger Type
              </span>
              <span className="text-xs font-mono text-foreground">{esc.trigger_type}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-mono text-muted-foreground block mb-0.5">
                Severity
              </span>
              <StatusPill status={esc.severity} size="sm" />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-mono text-muted-foreground block mb-0.5">
                Status
              </span>
              <StatusPill status={esc.status} size="sm" />
            </div>
          </div>

          <div>
            <span className="text-[10px] uppercase tracking-widest font-mono text-muted-foreground block mb-1.5">
              Payload
            </span>
            <pre className="p-3 rounded bg-muted text-xs font-mono text-foreground overflow-x-auto leading-relaxed border border-border">
              {JSON.stringify(esc.payload, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

export function EscalationsPanel({ escalations }: Props) {
  const openCount = escalations.filter(e => e.status === "OPEN").length;
  const criticalCount = escalations.filter(e => e.severity === "CRITICAL").length;

  return (
    <section className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">
            D — Escalations
          </h2>
          {openCount > 0 && (
            <span
              className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border"
              style={{
                color: "var(--status-broken)",
                borderColor: "var(--status-broken-border)",
                backgroundColor: "var(--status-broken-dim)",
              }}
            >
              <Siren className="w-2.5 h-2.5" />
              {openCount} OPEN
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {criticalCount > 0 && (
            <span className="text-xs font-mono" style={{ color: "var(--status-broken)" }}>
              {criticalCount} CRITICAL
            </span>
          )}
          <span className="text-xs text-muted-foreground font-mono">
            {escalations.length} total
          </span>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {escalations.length === 0 ? (
          <p className="text-sm text-muted-foreground font-mono text-center py-6">
            No escalations recorded.
          </p>
        ) : (
          escalations.map((esc) => (
            <EscalationRow key={esc.escalation_id} esc={esc} />
          ))
        )}
      </div>
    </section>
  );
}
