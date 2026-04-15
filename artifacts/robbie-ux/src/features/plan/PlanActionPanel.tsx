import { useState } from "react";
import { Send } from "lucide-react";

interface Props {
  availableActions: string[];
  isSubmitting: boolean;
  onSubmit: (actionType: string, note: string) => void;
}

export function PlanActionPanel({ availableActions, isSubmitting, onSubmit }: Props) {
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [note, setNote] = useState("");

  function handleSubmit() {
    if (!selectedAction) return;
    onSubmit(selectedAction, note);
  }

  return (
    <section className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h2 className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">
          C — Actions
        </h2>
        <span className="text-xs font-mono text-muted-foreground">
          {availableActions.length} available
        </span>
      </div>

      <div className="p-4 space-y-4">
        {availableActions.length === 0 ? (
          <p className="text-sm text-muted-foreground font-mono text-center py-4">
            No actions available for this plan state.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {availableActions.map((action) => {
                const isSelected = selectedAction === action;
                return (
                  <button
                    key={action}
                    onClick={() => setSelectedAction(isSelected ? null : action)}
                    disabled={isSubmitting}
                    className="px-3 py-1.5 rounded border text-xs font-mono font-medium transition-colors disabled:opacity-50"
                    style={
                      isSelected
                        ? {
                            color: "var(--background)",
                            backgroundColor: "var(--primary)",
                            borderColor: "var(--primary)",
                          }
                        : {
                            color: "var(--muted-foreground)",
                            backgroundColor: "transparent",
                            borderColor: "var(--border)",
                          }
                    }
                  >
                    {action}
                  </button>
                );
              })}
            </div>

            {selectedAction && (
              <div className="space-y-3 pt-1">
                <div>
                  <label
                    htmlFor="action-note"
                    className="block text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1.5"
                  >
                    Note (optional)
                  </label>
                  <textarea
                    id="action-note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    disabled={isSubmitting}
                    rows={2}
                    placeholder="Add a note to this action intent..."
                    className="w-full px-3 py-2 rounded border border-border bg-background text-xs font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none disabled:opacity-50"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-muted-foreground">
                    Submitting:{" "}
                    <span className="text-foreground">{selectedAction}</span>
                  </span>
                  <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono font-medium transition-colors disabled:opacity-50"
                    style={{
                      color: "var(--background)",
                      backgroundColor: "var(--primary)",
                    }}
                  >
                    {isSubmitting ? (
                      <>Submitting...</>
                    ) : (
                      <>
                        <Send className="w-3 h-3" />
                        Submit Intent
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
