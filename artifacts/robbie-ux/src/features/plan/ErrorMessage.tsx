import { AlertTriangle } from "lucide-react";

interface Props {
  message: string;
  onDismiss?: () => void;
}

export function ErrorMessage({ message, onDismiss }: Props) {
  return (
    <div
      className="rounded-lg border px-4 py-3 flex items-start gap-3"
      style={{
        borderColor: "var(--status-broken-border)",
        backgroundColor: "var(--status-broken-dim)",
      }}
    >
      <AlertTriangle
        className="w-4 h-4 flex-shrink-0 mt-0.5"
        style={{ color: "var(--status-broken)" }}
      />
      <div className="flex-1 space-y-1">
        <p className="text-sm font-mono" style={{ color: "var(--status-broken)" }}>
          {message}
        </p>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-xs font-mono underline text-muted-foreground hover:text-foreground"
          >
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
}
