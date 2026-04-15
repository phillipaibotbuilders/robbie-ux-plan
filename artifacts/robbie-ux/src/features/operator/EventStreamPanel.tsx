import { useState } from "react";
import type { EventStreamEntry } from "@workspace/api-client-react";
import { ChevronDown, ChevronRight, Zap, AlertTriangle, Siren, ArrowRightCircle, CheckCircle, Package } from "lucide-react";

interface Props {
  events: EventStreamEntry[];
}

type EventCategory = "normal" | "anomaly" | "escalation";

function categorise(eventType: string): EventCategory {
  if (eventType === "ANOMALY_DETECTED")    return "anomaly";
  if (eventType === "ESCALATION_TRIGGERED") return "escalation";
  return "normal";
}

function EventIcon({ eventType }: { eventType: string }) {
  switch (eventType) {
    case "GATE_REQUEST_CREATED":  return <ArrowRightCircle className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "hsl(195 80% 42%)" }} />;
    case "APPROVAL_GRANTED":      return <CheckCircle      className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--status-ok)"      }} />;
    case "DISPATCH_ISSUED":       return <Package          className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "hsl(270 60% 65%)"     }} />;
    case "ANOMALY_DETECTED":      return <AlertTriangle    className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--status-broken)"  }} />;
    case "ESCALATION_TRIGGERED":  return <Siren            className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--status-partial)" }} />;
    default:                      return <Zap              className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground" />;
  }
}

const EVENT_TYPE_COLORS: Record<string, string> = {
  GATE_REQUEST_CREATED:  "hsl(195 80% 42%)",
  APPROVAL_GRANTED:      "var(--status-ok)",
  DISPATCH_ISSUED:       "hsl(270 60% 65%)",
  ANOMALY_DETECTED:      "var(--status-broken)",
  ESCALATION_TRIGGERED:  "var(--status-partial)",
};

const CATEGORY_LEFT_BAR: Record<EventCategory, string> = {
  normal:     "transparent",
  anomaly:    "var(--status-broken)",
  escalation: "var(--status-partial)",
};

const CATEGORY_BG: Record<EventCategory, string> = {
  normal:     "transparent",
  anomaly:    "rgba(239,68,68,0.04)",
  escalation: "rgba(249,115,22,0.04)",
};

function formatTimestamp(ts: string): string {
  try {
    const d = new Date(ts);
    return d.toISOString().replace("T", " ").replace("Z", " UTC");
  } catch {
    return ts;
  }
}

function EventRow({ event }: { event: EventStreamEntry }) {
  const [expanded, setExpanded] = useState(false);
  const category  = categorise(event.event_type);
  const typeColor = EVENT_TYPE_COLORS[event.event_type] ?? "hsl(var(--muted-foreground))";
  const leftBar   = CATEGORY_LEFT_BAR[category];
  const rowBg     = CATEGORY_BG[category];

  return (
    <div
      className="rounded-md border overflow-hidden"
      style={{
        borderColor: category === "normal" ? "var(--border)" :
                     category === "anomaly" ? "var(--status-broken-border)" :
                     "var(--status-partial-border)",
        backgroundColor: rowBg,
      }}
    >
      <div className="flex">
        <div className="w-0.5 flex-shrink-0" style={{ backgroundColor: leftBar }} />

        <button
          onClick={() => setExpanded(!expanded)}
          className="flex-1 flex items-start gap-2.5 px-3 py-2.5 text-left hover:bg-white/[0.02] transition-colors"
        >
          <span className="flex-shrink-0 mt-0.5">
            {expanded
              ? <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
              : <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
            }
          </span>

          <EventIcon eventType={event.event_type} />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <span
                className="text-xs font-mono font-semibold"
                style={{ color: typeColor }}
              >
                {event.event_type}
              </span>
              <span className="text-[10px] font-mono text-muted-foreground px-1.5 py-0.5 rounded bg-muted">
                {event.object_type}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-mono text-muted-foreground">
                {formatTimestamp(event.timestamp)}
              </span>
              <span className="text-[10px] font-mono text-muted-foreground truncate opacity-70">
                {event.object_id}
              </span>
            </div>
          </div>
        </button>
      </div>

      {expanded && (
        <div className="border-t border-border bg-background/40 px-3 py-3">
          <pre className="text-xs font-mono text-foreground overflow-x-auto leading-relaxed">
            {JSON.stringify(event.payload, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

export function EventStreamPanel({ events }: Props) {
  const anomalyCount    = events.filter(e => e.event_type === "ANOMALY_DETECTED").length;
  const escalationCount = events.filter(e => e.event_type === "ESCALATION_TRIGGERED").length;
  const signalCount     = anomalyCount + escalationCount;

  return (
    <section className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h2 className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
          D — Event Stream
        </h2>
        <div className="flex items-center gap-3">
          {anomalyCount > 0 && (
            <span className="text-xs font-mono" style={{ color: "var(--status-broken)" }}>
              {anomalyCount} anomaly
            </span>
          )}
          {escalationCount > 0 && (
            <span className="text-xs font-mono" style={{ color: "var(--status-partial)" }}>
              {escalationCount} escalation
            </span>
          )}
          {signalCount === 0 && (
            <span className="text-xs font-mono" style={{ color: "var(--status-ok)" }}>
              No signals
            </span>
          )}
          <span className="text-xs text-muted-foreground font-mono">
            {events.length} events
          </span>
        </div>
      </div>

      <div className="p-4 space-y-1.5 max-h-[520px] overflow-y-auto">
        {events.map((event, i) => (
          <EventRow key={`${event.object_id}-${i}`} event={event} />
        ))}
        {events.length === 0 && (
          <p className="text-sm text-muted-foreground font-mono text-center py-6">
            No events recorded.
          </p>
        )}
      </div>
    </section>
  );
}
