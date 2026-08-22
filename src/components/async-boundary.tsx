import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AsyncBoundaryProps {
  isPending: boolean;
  isError: boolean;
  error: { message: string } | null;
  isEmpty?: boolean;
  onRetry?: () => void;
  isRetrying?: boolean;
  loadingFallback: ReactNode;
  emptyFallback?: ReactNode;
  children: ReactNode;
}

export function AsyncBoundary({
  isPending,
  isError,
  error,
  isEmpty,
  onRetry,
  isRetrying,
  loadingFallback,
  emptyFallback,
  children,
}: AsyncBoundaryProps) {
  if (isPending) return <>{loadingFallback}</>;

  if (isError) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <AlertCircle className="h-8 w-8 text-destructive" />
        <div>
          <p className="text-sm font-medium">Something went wrong</p>
          <p className="text-xs text-muted-foreground">{error?.message}</p>
        </div>
        {onRetry && (
          <Button
            size="sm"
            variant="outline"
            onClick={onRetry}
            disabled={isRetrying}
          >
            {isRetrying ? "Retrying..." : "Try again"}
          </Button>
        )}
      </div>
    );
  }

  if (isEmpty && emptyFallback) return <>{emptyFallback}</>;

  return <>{children}</>;
}
