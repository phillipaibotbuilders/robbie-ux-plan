interface Props {
  status: string;
}

const STATUS_COLORS: Record<string, { color: string; bg: string; border: string }> = {
  RUNNING:  { color: "var(--status-ok)",       bg: "var(--status-ok-dim)",       border: "var(--status-ok-border)"      },
  PAUSED:   { color: "var(--status-degraded)", bg: "var(--status-degraded-dim)", border: "var(--status-degraded-border)" },
  HALTED:   { color: "var(--status-broken)",   bg: "var(--status-broken-dim)",   border: "var(--status-broken-border)"  },
  COMPLETE: { color: "var(--status-ok)",       bg: "var(--status-ok-dim)",       border: "var(--status-ok-border)"      },
};

const DEFAULT_COLORS = {
  color: "var(--muted-foreground)",
  bg: "var(--muted)",
  border: "var(--border)",
};

export function StatusBadge({ status }: Props) {
  const palette = STATUS_COLORS[status] ?? DEFAULT_COLORS;

  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-widest border"
      style={{
        color: palette.color,
        backgroundColor: palette.bg,
        borderColor: palette.border,
      }}
    >
      {status}
    </span>
  );
}
