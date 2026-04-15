import { useState } from "react";
import type { EventStreamEntry } from "@workspace/api-client-react";
import { ChevronDown, ChevronRight } from "lucide-react";

interface Props {
  events: EventStreamEntry[];
}

const EVENT_TYPE_COLORS: Record<string, string> = {
  GATE_REQUEST_CREATED: "hsl(195 80% 42%)",
  APPROVAL_GRANTED:     "var(--status-ok)",
  DISPATCH_ISSUED:      "hsl(270 60% 65%)",
  ANOMALY_DETECTED:     "var(--status-broken)",
  ESCALATION_TRIGGERED: "var(--status-partial)",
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
  const color = EVENT_TYPE_COLORS[event.event_type] ?? "hsl(var(--muted-foreground))";

  return (
    <div className="border border-border rounded-md overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-start gap-3 px-3 py-2.5 text-left hover:bg-muted/30 transition-colors"
      >
        <span className="flex-shrink-0 mt-0.5">
          {expanded
            ? <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
            : <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
          }
        </span>

        <div className="flex-1 min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-xs font-mono font-semibold"
              style={{ color }}
            >
              {event.event_type}
            </span>
            <span className="text-[10px] font-mono text-muted-foreground px-1.5 py-0.5 rounded bg-muted">
              {event.object_type}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono text-muted-foreground">
              {formatTimestamp(event.timestamp)}
            </span>
            <span className="text-[11px] font-mono text-muted-foreground truncate">
              {event.object_id}
            </span>
          </div>
        </div>
      </button>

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
  const anomalyCount = events.filter(e =>
    e.event_type === "ANOMALY_DETECTED" || e.event_type === "ESCALATION_TRIGGERED"
  ).length;

  return (
    <section className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">
          C — Event Stream
        </h2>
        <div className="flex items-center gap-3">
          {anomalyCount > 0 && (
            <span className="text-xs font-mono" style={{ color: "var(--status-broken)" }}>
              {anomalyCount} anomaly events
            </span>
          )}
          <span className="text-xs text-muted-foreground font-mono">
            {events.length} events
          </span>
        </div>
      </div>

      <div className="p-4 space-y-2 max-h-[520px] overflow-y-auto">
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
