import { useGetOperatorState } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { SystemOverviewPanel } from "@/features/operator/SystemOverviewPanel";
import { ChainTracePanel } from "@/features/operator/ChainTracePanel";
import { EventStreamPanel } from "@/features/operator/EventStreamPanel";
import { EscalationsPanel } from "@/features/operator/EscalationsPanel";
import { AlertTriangle, RefreshCw, ShieldAlert, ShieldCheck, ShieldOff, ExternalLink } from "lucide-react";
import { Link } from "wouter";

function IntegrityIcon({ status }: { status: string }) {
  if (status === "OK")       return <ShieldCheck className="w-7 h-7" style={{ color: "var(--status-ok)" }} />;
  if (status === "DEGRADED") return <ShieldAlert className="w-7 h-7" style={{ color: "var(--status-degraded)" }} />;
  return <ShieldOff className="w-7 h-7" style={{ color: "var(--status-broken)" }} />;
}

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

  const integrityColor =
    data?.chain_integrity_status === "OK"       ? "var(--status-ok)"       :
    data?.chain_integrity_status === "DEGRADED" ? "var(--status-degraded)" :
    "var(--status-broken)";

  const openEscalations = data?.escalations.filter(e => e.status === "OPEN").length ?? 0;
  const brokenActions   = data?.chain_trace.filter(a => a.chain_status === "BROKEN").length ?? 0;

  return (
    <div className="min-h-screen bg-background">

      {/* ── CRITICAL INCIDENT STRIP ─────────────────────────────────────── */}
      {data && data.chain_integrity_status === "BROKEN" && (
        <div
          className="w-full px-4 py-2.5 flex items-center gap-3"
          style={{
            backgroundColor: "rgba(239,68,68,0.15)",
            borderBottom: "1px solid rgba(239,68,68,0.4)",
          }}
        >
          <AlertTriangle className="w-4 h-4 flex-shrink-0 animate-pulse" style={{ color: "var(--status-broken)" }} />
          <span className="text-xs font-mono font-bold uppercase tracking-widest" style={{ color: "var(--status-broken)" }}>
            Active Incident
          </span>
          <span className="text-xs font-mono text-muted-foreground">
            {brokenActions} broken action{brokenActions !== 1 ? "s" : ""} —&nbsp;
            {openEscalations} open escalation{openEscalations !== 1 ? "s" : ""}
          </span>
          <span className="ml-auto text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
            Read Only
          </span>
        </div>
      )}
      {data && data.chain_integrity_status === "DEGRADED" && (
        <div
          className="w-full px-4 py-2 flex items-center gap-3"
          style={{
            backgroundColor: "rgba(245,158,11,0.10)",
            borderBottom: "1px solid rgba(245,158,11,0.3)",
          }}
        >
          <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--status-degraded)" }} />
          <span className="text-xs font-mono font-semibold uppercase tracking-widest" style={{ color: "var(--status-degraded)" }}>
            Degraded
          </span>
          <span className="text-xs font-mono text-muted-foreground">
            {openEscalations} open escalation{openEscalations !== 1 ? "s" : ""}
          </span>
          <span className="ml-auto text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
            Read Only
          </span>
        </div>
      )}

      {/* ── HEADER ───────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4">

          {/* Left: dominant status display */}
          <div className="flex items-center gap-4">
            {data && <IntegrityIcon status={data.chain_integrity_status} />}

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                Operator View
              </span>
              {data ? (
                <>
                  <div className="flex items-center gap-2">
                    <span
                      className="text-xl font-mono font-bold leading-none"
                      style={{ color: integrityColor }}
                    >
                      {data.chain_integrity_status}
                    </span>
                    <span className="text-sm font-mono text-muted-foreground">
                      — {planId}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {data.organisation} · {data.lane_type}
                  </span>
                </>
              ) : (
                <span className="text-sm font-mono font-semibold text-foreground">{planId}</span>
              )}
            </div>
          </div>

          {/* Right: plan view link + meta + refresh */}
          <div className="flex items-center gap-3">
            <Link
              href={`/plans/${planId}`}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded border border-border text-xs font-mono text-muted-foreground hover:text-foreground hover:border-primary transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Open Plan View
            </Link>
            {data && openEscalations > 0 && (
              <div
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-mono font-semibold"
                style={{
                  color: "var(--status-broken)",
                  borderColor: "var(--status-broken-border)",
                  backgroundColor: "var(--status-broken-dim)",
                }}
              >
                <AlertTriangle className="w-3 h-3" />
                {openEscalations} open
              </div>
            )}
            {data && (
              <span className="text-[10px] font-mono text-muted-foreground px-2 py-1 rounded bg-muted hidden sm:block">
                {data.diagnostic_version}
              </span>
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

      {/* ── CONTENT ──────────────────────────────────────────────────────── */}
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
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5">
              <SystemOverviewPanel state={data} />
              <ChainTracePanel actions={data.chain_trace} />
              <EscalationsPanel escalations={data.escalations} />
              <EventStreamPanel events={data.event_stream} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
