import { useState, useEffect, useCallback } from "react";
import { useParams } from "wouter";
import type { PlanState } from "@workspace/api-client-react";
import { getPlan, submitAction } from "@/api/plans";
import { VortexApiError } from "@/api/vortex-client";
import { PlanDetail } from "@/features/plan/PlanDetail";
import { PlanLineItems } from "@/features/plan/PlanLineItems";
import { PlanActionPanel } from "@/features/plan/PlanActionPanel";
import { LoadingState } from "@/features/plan/LoadingState";
import { ErrorMessage } from "@/features/plan/ErrorMessage";
import { RefreshCw } from "lucide-react";

export default function PlanView() {
  const params = useParams<{ planId: string }>();
  const planId = params.planId ?? "";

  const [planState, setPlanState] = useState<PlanState | null>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchPlan = useCallback(async () => {
    if (!planId) return;
    setIsFetching(true);
    setErrorMessage(null);
    try {
      const state = await getPlan(planId);
      setPlanState(state);
    } catch (err) {
      const msg =
        err instanceof VortexApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Unknown error loading plan";
      setErrorMessage(msg);
    } finally {
      setIsFetching(false);
    }
  }, [planId]);

  useEffect(() => {
    fetchPlan();
  }, [fetchPlan]);

  async function handleActionSubmit(actionType: string, note: string) {
    if (!planId) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const updated = await submitAction(planId, actionType, note || undefined);
      setPlanState(updated);
    } catch (err) {
      const msg =
        err instanceof VortexApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Unknown error submitting action";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!planId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-2">
          <p className="text-sm font-mono text-destructive">Missing planId in route</p>
          <p className="text-xs font-mono text-muted-foreground">Route must be /plans/:planId</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
              Plan View
            </span>
            <span className="text-sm font-mono font-semibold text-foreground">
              {planId}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {planState && (
              <span className="text-xs font-mono text-muted-foreground hidden sm:block">
                {planState.title}
              </span>
            )}
            <button
              onClick={fetchPlan}
              disabled={isFetching}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-border text-xs font-mono text-muted-foreground hover:text-foreground hover:border-primary transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {isFetching && !planState && <LoadingState planId={planId} />}

        {errorMessage && (
          <ErrorMessage
            message={errorMessage}
            onDismiss={() => setErrorMessage(null)}
          />
        )}

        {planState && (
          <>
            <PlanDetail state={planState} />
            <PlanLineItems items={planState.line_items} />
            <PlanActionPanel
              availableActions={planState.available_actions}
              isSubmitting={isSubmitting}
              onSubmit={handleActionSubmit}
            />
          </>
        )}
      </main>
    </div>
  );
}
