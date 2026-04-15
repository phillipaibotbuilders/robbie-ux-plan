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
  const isOpen         = esc.status === "OPEN";
  const isAcknowledged = esc.status === "ACKNOWLEDGED";

  const accentColor = SEVERITY_ACCENT[esc.severity] ?? "var(--status-degraded)";
  const dimColor    = SEVERITY_DIM[esc.severity]    ?? "var(--status-degraded-dim)";
  const borderColor = SEVERITY_BORDER[esc.severity] ?? "var(--status-degraded-border)";

  const rowBg       = isOpen ? dimColor : "transparent";
  const rowOpacity  = isAcknowledged ? "opacity-60" : "";

  return (
    <div
      className={`rounded-lg border overflow-hidden ${rowOpacity}`}
      style={{ borderColor: isOpen ? borderColor : "var(--border)" }}
    >
      <div className="flex">
        {/* Left severity bar — only for OPEN */}
        {isOpen && (
          <div className="w-1 flex-shrink-0" style={{ backgroundColor: accentColor }} />
        )}

        <div className="flex-1">
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.02]"
            style={{ backgroundColor: rowBg }}
          >
            <span className="flex-shrink-0">
              {expanded
                ? <ChevronDown className="w-4 h-4 text-muted-foreground" />
                : <ChevronRight className="w-4 h-4 text-muted-foreground" />
              }
            </span>

            {isOpen && (
              <Siren
                className="w-4 h-4 flex-shrink-0 animate-pulse"
                style={{ color: accentColor }}
              />
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span
                  className="font-mono text-sm font-semibold"
                  style={{ color: isOpen ? accentColor : "hsl(var(--foreground))" }}
                >
                  {esc.escalation_id}
                </span>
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
            <div
              className="border-t px-4 py-4 bg-background/40 space-y-3"
              style={{ borderColor: isOpen ? borderColor : "var(--border)" }}
            >
              <div className="grid grid-cols-2 gap-x-6 gap-y-3">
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
      </div>
    </div>
  );
}

export function EscalationsPanel({ escalations }: Props) {
  const openCount     = escalations.filter(e => e.status === "OPEN").length;
  const criticalCount = escalations.filter(e => e.severity === "CRITICAL").length;

  // Sort: OPEN first, then ACKNOWLEDGED, then RESOLVED — display order only
  const sorted = [
    ...escalations.filter(e => e.status === "OPEN"),
    ...escalations.filter(e => e.status === "ACKNOWLEDGED"),
    ...escalations.filter(e => e.status === "RESOLVED"),
  ];

  return (
    <section className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2.5">
          <h2 className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
            C — Escalations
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
              <Siren className="w-2.5 h-2.5 animate-pulse" />
              {openCount} OPEN
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {criticalCount > 0 && (
            <span className="text-xs font-mono font-semibold" style={{ color: "var(--status-broken)" }}>
              {criticalCount} CRITICAL
            </span>
          )}
          <span className="text-xs text-muted-foreground font-mono">
            {escalations.length} total
          </span>
        </div>
      </div>

      <div className="p-4 space-y-2">
        {escalations.length === 0 ? (
          <p className="text-sm text-muted-foreground font-mono text-center py-6">
            No escalations recorded.
          </p>
        ) : (
          sorted.map((esc) => (
            <EscalationRow key={esc.escalation_id} esc={esc} />
          ))
        )}
      </div>
    </section>
  );
}
