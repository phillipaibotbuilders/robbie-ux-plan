import { useGetOperatorState } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { SystemOverviewPanel } from "@/features/operator/SystemOverviewPanel";
import { ChainTracePanel } from "@/features/operator/ChainTracePanel";
import { EventStreamPanel } from "@/features/operator/EventStreamPanel";
import { EscalationsPanel } from "@/features/operator/EscalationsPanel";
import { IntegrityDot } from "@/features/operator/StatusPill";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function OperatorView() {
  const params = useParams<{ planId: string }>();
  const planId = params.planId ?? "";

  const { data, isLoading, isError, error, refetch, isFetching } = useGetOperatorState(planId, {
    query: { enabled: !!planId },
  });

  if (!planId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-2">
          <p className="text-sm font-mono text-destructive">Missing planId in route</p>
          <p className="text-xs font-mono text-muted-foreground">Route must be /operator/:planId</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex flex-col">
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                Operator View
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono font-semibold text-foreground">
                  {planId}
                </span>
                {data && (
                  <div className="flex items-center gap-1.5">
                    <IntegrityDot status={data.chain_integrity_status} />
                    <span
                      className="text-xs font-mono font-semibold"
                      style={{
                        color:
                          data.chain_integrity_status === "OK"       ? "var(--status-ok)"       :
                          data.chain_integrity_status === "DEGRADED" ? "var(--status-degraded)" :
                          "var(--status-broken)"
                      }}
                    >
                      {data.chain_integrity_status}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {data && (
              <>
                <span className="text-xs font-mono text-muted-foreground hidden sm:block">
                  {data.organisation}
                </span>
                <span className="text-[10px] font-mono text-muted-foreground px-2 py-1 rounded bg-muted hidden sm:block">
                  {data.diagnostic_version}
                </span>
              </>
            )}
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-border text-xs font-mono text-muted-foreground hover:text-foreground hover:border-primary transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-primary" />
            <p className="text-sm font-mono text-muted-foreground">
              Fetching operator state for <span className="text-foreground">{planId}</span>...
            </p>
          </div>
        )}

        {isError && !isLoading && (
          <div className="rounded-lg border p-6 flex items-start gap-4"
            style={{
              borderColor: "var(--status-broken-border)",
              backgroundColor: "var(--status-broken-dim)",
            }}
          >
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "var(--status-broken)" }} />
            <div className="space-y-1">
              <p className="text-sm font-mono font-semibold" style={{ color: "var(--status-broken)" }}>
                Failed to load operator state
              </p>
              <p className="text-xs font-mono text-muted-foreground">
                {error instanceof Error ? error.message : "Unknown error"}
              </p>
              <button
                onClick={() => refetch()}
                className="mt-2 text-xs font-mono underline text-muted-foreground hover:text-foreground"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {data && !isLoading && (
          <div className="space-y-6">
            {/* Anomaly summary banner if degraded/broken */}
            {data.chain_integrity_status !== "OK" && (
              <div
                className="rounded-lg border px-4 py-3 flex items-center gap-3"
                style={{
                  borderColor: data.chain_integrity_status === "BROKEN"
                    ? "var(--status-broken-border)"
                    : "var(--status-degraded-border)",
                  backgroundColor: data.chain_integrity_status === "BROKEN"
                    ? "var(--status-broken-dim)"
                    : "var(--status-degraded-dim)",
                }}
              >
                <AlertTriangle
                  className="w-4 h-4 flex-shrink-0"
                  style={{
                    color: data.chain_integrity_status === "BROKEN"
                      ? "var(--status-broken)"
                      : "var(--status-degraded)",
                  }}
                />
                <div className="flex-1">
                  <span
                    className="text-xs font-mono font-semibold"
                    style={{
                      color: data.chain_integrity_status === "BROKEN"
                        ? "var(--status-broken)"
                        : "var(--status-degraded)",
                    }}
                  >
                    Chain integrity is {data.chain_integrity_status}.
                  </span>
                  <span className="text-xs font-mono text-muted-foreground ml-2">
                    {data.escalations.filter(e => e.status === "OPEN").length} open escalation
                    {data.escalations.filter(e => e.status === "OPEN").length !== 1 ? "s" : ""} —&nbsp;
                    {data.chain_trace.filter(a => a.anomalies.length > 0).length} action
                    {data.chain_trace.filter(a => a.anomalies.length > 0).length !== 1 ? "s" : ""} with anomalies.
                  </span>
                </div>
                <span
                  className="text-[10px] font-mono font-semibold uppercase tracking-widest"
                  style={{ color: "var(--status-broken)" }}
                >
                  Read only
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6">
              <SystemOverviewPanel state={data} />
              <ChainTracePanel actions={data.chain_trace} />
              <EventStreamPanel events={data.event_stream} />
              <EscalationsPanel escalations={data.escalations} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
