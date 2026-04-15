import { useState } from "react";
import type { PlanLineItem } from "@workspace/api-client-react";
import { ChevronDown, ChevronRight } from "lucide-react";

interface Props {
  items: PlanLineItem[];
}

function LineItemRow({ item }: { item: PlanLineItem }) {
  const [expanded, setExpanded] = useState(false);
  const payloadKeys = Object.keys(item.payload ?? {});

  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/40 transition-colors"
      >
        <span className="flex-shrink-0">
          {expanded
            ? <ChevronDown className="w-4 h-4 text-muted-foreground" />
            : <ChevronRight className="w-4 h-4 text-muted-foreground" />
          }
        </span>

        <span className="font-mono text-sm text-foreground font-medium flex-1">
          {item.action_type_context}
        </span>

        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-border text-muted-foreground">
          {item.gate_type}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-border px-4 py-4 space-y-3 bg-background/40">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div>
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block mb-0.5">
                Requested By
              </span>
              <span className="text-xs font-mono text-foreground">{item.requested_by}</span>
            </div>
            <div>
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block mb-0.5">
                Requested At
              </span>
              <span className="text-xs font-mono text-foreground">
                {new Date(item.requested_at).toISOString().replace("T", " ").slice(0, 19)} UTC
              </span>
            </div>
          </div>

          {payloadKeys.length > 0 && (
            <div>
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block mb-1.5">
                Payload
              </span>
              <pre className="p-3 rounded bg-muted text-xs font-mono text-foreground overflow-x-auto leading-relaxed border border-border">
                {JSON.stringify(item.payload, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function PlanLineItems({ items }: Props) {
  return (
    <section className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">
          B — Line Items
        </h2>
        <span className="text-xs font-mono text-muted-foreground">
          {items.length} item{items.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="p-4 space-y-3">
        {items.map((item) => (
          <LineItemRow key={item.action_type_context} item={item} />
        ))}
        {items.length === 0 && (
          <p className="text-sm text-muted-foreground font-mono text-center py-6">
            No line items.
          </p>
        )}
      </div>
    </section>
  );
}
