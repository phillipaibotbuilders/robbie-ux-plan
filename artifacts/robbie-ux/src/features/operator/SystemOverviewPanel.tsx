import type { OperatorState } from "@workspace/api-client-react";
import { ShieldCheck, ShieldAlert, ShieldOff } from "lucide-react";

interface Props {
  state: OperatorState;
}

function IntegrityBlock({ status }: { status: string }) {
  const color =
    status === "OK"       ? "var(--status-ok)"       :
    status === "DEGRADED" ? "var(--status-degraded)" :
    "var(--status-broken)";

  const dimColor =
    status === "OK"       ? "var(--status-ok-dim)"       :
    status === "DEGRADED" ? "var(--status-degraded-dim)" :
    "var(--status-broken-dim)";

  const borderColor =
    status === "OK"       ? "var(--status-ok-border)"       :
    status === "DEGRADED" ? "var(--status-degraded-border)" :
    "var(--status-broken-border)";

  const Icon =
    status === "OK"       ? ShieldCheck :
    status === "DEGRADED" ? ShieldAlert  :
    ShieldOff;

  const description =
    status === "OK"       ? "All action chains validated" :
    status === "DEGRADED" ? "Partial anomalies detected"  :
    "Chain integrity compromised";

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-lg border"
      style={{ backgroundColor: dimColor, borderColor }}
    >
      <Icon className="w-5 h-5 flex-shrink-0" style={{ color }} />
      <div>
        <span className="text-sm font-mono font-bold block" style={{ color }}>
          {status}
        </span>
        <span className="text-[11px] font-mono text-muted-foreground">
          {description}
        </span>
      </div>
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 py-2 border-b border-border last:border-0">
      <span className="w-44 flex-shrink-0 text-[11px] font-mono text-muted-foreground uppercase tracking-wider">
        {label}
      </span>
      <span className="text-sm text-foreground font-mono">{value}</span>
    </div>
  );
}

export function SystemOverviewPanel({ state }: Props) {
  return (
    <section className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="px-4 py-3 border-b border-border">
        <h2 className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
          A — System Overview
        </h2>
      </div>

      <div className="px-4 pt-3 pb-4 space-y-3">
        {/* Featured: chain integrity */}
        <IntegrityBlock status={state.chain_integrity_status} />

        {/* Supporting metadata — quieter */}
        <div className="pt-1">
          <MetaRow label="Plan ID"            value={state.plan_id} />
          <MetaRow label="Organisation"       value={state.organisation} />
          <MetaRow label="Lane Type"          value={state.lane_type} />
          <MetaRow label="Outcome Path"       value={state.outcome_path} />
          <MetaRow label="System State"       value={state.system_state} />
          <MetaRow label="Diagnostic Version" value={state.diagnostic_version} />
        </div>
      </div>
    </section>
  );
}
