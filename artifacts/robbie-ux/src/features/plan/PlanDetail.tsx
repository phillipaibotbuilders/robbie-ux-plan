import type { PlanState } from "@workspace/api-client-react";
import { StatusBadge } from "./StatusBadge";

interface Props {
  state: PlanState;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start gap-4 py-2.5 border-b border-border last:border-0">
      <span className="w-40 flex-shrink-0 text-xs font-mono text-muted-foreground">
        {label}
      </span>
      <span className="text-xs font-mono text-foreground">{value}</span>
    </div>
  );
}

export function PlanDetail({ state }: Props) {
  return (
    <section className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">
          A — Plan Detail
        </h2>
        <StatusBadge status={state.status} />
      </div>

      <div className="px-4 py-1">
        <Row label="Plan ID"            value={state.plan_id} />
        <Row label="Organisation"       value={state.title} />
        <Row label="Lane Type"          value={state.lane_type} />
        <Row label="Outcome Path"       value={state.outcome_path} />
        <Row label="Diagnostic Version" value={state.diagnostic_version} />
        <Row label="Status"             value={state.status} />
      </div>
    </section>
  );
}
