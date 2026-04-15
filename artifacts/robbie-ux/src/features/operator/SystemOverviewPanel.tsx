import type { OperatorState } from "@workspace/api-client-react";
import { StatusPill, IntegrityDot } from "./StatusPill";

interface Props {
  state: OperatorState;
}

const fields: { key: keyof OperatorState; label: string }[] = [
  { key: "plan_id",            label: "Plan ID"            },
  { key: "organisation",       label: "Organisation"       },
  { key: "lane_type",          label: "Lane Type"          },
  { key: "outcome_path",       label: "Outcome Path"       },
  { key: "diagnostic_version", label: "Diagnostic Version" },
  { key: "system_state",       label: "System State"       },
];

export function SystemOverviewPanel({ state }: Props) {
  return (
    <section className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">
          A — System Overview
        </h2>
        <div className="flex items-center gap-2">
          <IntegrityDot status={state.chain_integrity_status} />
          <StatusPill status={state.chain_integrity_status} />
        </div>
      </div>

      <div className="divide-y divide-border">
        {fields.map(({ key, label }) => {
          const value = state[key];
          return (
            <div key={key} className="flex items-center px-4 py-2.5 gap-4">
              <span className="w-44 flex-shrink-0 text-xs text-muted-foreground font-mono">
                {label}
              </span>
              <span className="text-sm text-foreground font-mono break-all">
                {String(value)}
              </span>
            </div>
          );
        })}

        <div className="flex items-center px-4 py-2.5 gap-4">
          <span className="w-44 flex-shrink-0 text-xs text-muted-foreground font-mono">
            Chain Integrity
          </span>
          <div className="flex items-center gap-2">
            <IntegrityDot status={state.chain_integrity_status} />
            <span
              className="text-sm font-mono font-semibold"
              style={{
                color:
                  state.chain_integrity_status === "OK"       ? "var(--status-ok)"       :
                  state.chain_integrity_status === "DEGRADED" ? "var(--status-degraded)" :
                  "var(--status-broken)"
              }}
            >
              {state.chain_integrity_status}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
