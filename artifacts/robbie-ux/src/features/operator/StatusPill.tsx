interface StatusPillProps {
  status: string;
  size?: "sm" | "md";
}

const chainStatusMap: Record<string, { label: string; cls: string }> = {
  OK:       { label: "OK",       cls: "chain-ok"      },
  VALID:    { label: "VALID",    cls: "chain-ok"      },
  DEGRADED: { label: "DEGRADED", cls: "chain-degraded" },
  PARTIAL:  { label: "PARTIAL",  cls: "chain-partial"  },
  BROKEN:   { label: "BROKEN",   cls: "chain-broken"   },
};

const severityMap: Record<string, { label: string; cls: string }> = {
  LOW:      { label: "LOW",      cls: "chain-ok"      },
  MEDIUM:   { label: "MEDIUM",   cls: "chain-degraded" },
  HIGH:     { label: "HIGH",     cls: "chain-partial"  },
  CRITICAL: { label: "CRITICAL", cls: "chain-broken"   },
};

const escalationStatusMap: Record<string, { label: string; cls: string }> = {
  OPEN:         { label: "OPEN",         cls: "chain-broken"   },
  ACKNOWLEDGED: { label: "ACKNOWLEDGED", cls: "chain-degraded" },
  RESOLVED:     { label: "RESOLVED",     cls: "chain-ok"       },
};

function resolveDisplay(status: string): { label: string; cls: string } {
  return (
    chainStatusMap[status] ??
    severityMap[status] ??
    escalationStatusMap[status] ?? { label: status, cls: "chain-degraded" }
  );
}

export function StatusPill({ status, size = "md" }: StatusPillProps) {
  const { label, cls } = resolveDisplay(status.toUpperCase());
  const sizeClass = size === "sm"
    ? "px-1.5 py-0.5 text-[10px] tracking-widest"
    : "px-2 py-0.5 text-xs tracking-wider";

  return (
    <span className={`inline-flex items-center rounded border font-mono font-semibold uppercase ${sizeClass} ${cls}`}>
      {label}
    </span>
  );
}

export function IntegrityDot({ status }: { status: string }) {
  const upper = status.toUpperCase();
  const color =
    upper === "OK" ? "var(--status-ok)" :
    upper === "DEGRADED" ? "var(--status-degraded)" :
    upper === "BROKEN" ? "var(--status-broken)" :
    upper === "PARTIAL" ? "var(--status-partial)" :
    "hsl(var(--muted-foreground))";

  return (
    <span
      className="inline-block w-2 h-2 rounded-full flex-shrink-0"
      style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }}
    />
  );
}
