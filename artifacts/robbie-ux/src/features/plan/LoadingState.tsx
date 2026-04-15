import { RefreshCw } from "lucide-react";

interface Props {
  planId: string;
}

export function LoadingState({ planId }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-3">
      <RefreshCw className="w-6 h-6 animate-spin text-primary" />
      <p className="text-sm font-mono text-muted-foreground">
        Fetching plan state for <span className="text-foreground">{planId}</span>...
      </p>
    </div>
  );
}
