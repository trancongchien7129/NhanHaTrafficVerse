import type { ReactNode } from "react";
import { AlertTriangle, Inbox, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LoadingScreen({ label = "Đang tải dữ liệu…", className }: { label?: string; className?: string }) {
  return (
    <div className={cn("flex min-h-[40vh] flex-col items-center justify-center gap-4", className)} role="status">
      <div className="relative h-12 w-12">
        <span className="absolute inset-0 rounded-full border border-primary/30" />
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary" />
        <span className="absolute inset-3 rounded-full bg-primary/20" />
      </div>
      <p className="label-mono">{label}</p>
    </div>
  );
}

export function ErrorState({
  title = "Không tải được nội dung",
  message = "Đã có lỗi xảy ra. Vui lòng thử lại.",
  onRetry,
  className,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div className={cn("panel flex flex-col items-center gap-3 px-6 py-10 text-center", className)} role="alert">
      <AlertTriangle className="h-8 w-8 text-destructive" />
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      {onRetry && (
        <Button variant="subtle" size="sm" onClick={onRetry}>
          <RotateCcw /> Thử lại
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  message,
  icon,
  action,
  className,
}: {
  title: string;
  message?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-6 py-10 text-center", className)}>
      <div className="text-muted-foreground">{icon ?? <Inbox className="h-8 w-8" />}</div>
      <h3 className="font-semibold">{title}</h3>
      {message && <p className="max-w-md text-sm text-muted-foreground">{message}</p>}
      {action}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-border pb-8 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl animate-rise">
        <p className="label-mono text-primary">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold md:text-4xl">{title}</h1>
        {description && <p className="mt-3 text-muted-foreground md:text-lg">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect x="1" y="1" width="30" height="30" rx="7" className="fill-surface-2 stroke-primary/50" strokeWidth="1" />
        <path d="M6 24 L16 8 L26 24" className="fill-none stroke-primary" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M11 24 L16 16 L21 24" className="fill-none stroke-secondary" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="16" cy="8" r="2" className="fill-primary" />
      </svg>
      {!compact && (
        <span className="leading-none">
          <span className="block font-display text-[0.95rem] font-semibold tracking-wide">NHÂN HÀ</span>
          <span className="block font-mono text-[0.6rem] tracking-[0.2em] text-primary">3D TRAFFICVERSE</span>
        </span>
      )}
    </span>
  );
}
