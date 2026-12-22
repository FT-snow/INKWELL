"use client";

import { useEffect, useState } from "react";
import type { ApiError } from "@/lib/api";

export function ErrorNotice({
  error,
  children,
  onRetry,
  retryLabel = "Try again",
}: {
  error: ApiError;
  children?: React.ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div role="alert" className="rounded-panel border border-alert/60 bg-surface p-5">
      <p className="text-base font-semibold text-alert">{error.message}</p>
      {children && <p className="mt-1 max-w-[60ch] text-ui text-cream">{children}</p>}
      <div className="mt-1 flex flex-wrap items-start gap-x-6">
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn-text">
            {retryLabel}
          </button>
        )}
        {error.detail && (
          <details className="min-w-0 max-w-full text-meta text-muted">
            <summary className="flex min-h-11 items-center underline decoration-control underline-offset-4 hover:text-cream">
              Technical detail
            </summary>
            <p className="pb-2 [overflow-wrap:anywhere]">{error.detail}</p>
          </details>
        )}
      </div>
    </div>
  );
}

function elapsed(seconds: number) {
  return seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
}

/** Shown while the model works. The server reports no progress, so this lists the work and counts time. */
export function Working({ title, steps, onCancel }: { title: string; steps: string[]; onCancel?: () => void }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="rounded-panel bg-surface p-5">
      <div className="flex items-baseline justify-between gap-4">
        <p role="status" className="flex items-center gap-3 text-base font-semibold">
          <span aria-hidden className="working-dot size-2 shrink-0 rounded-full bg-ember" />
          {title}
        </p>
        <p className="shrink-0 text-ui tabular-nums text-muted">
          <span className="sr-only">Time so far: </span>
          {elapsed(seconds)}
        </p>
      </div>
      <ul className="mt-3 space-y-1 pl-5 text-ui text-muted">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ul>
      {seconds >= 20 && <p className="mt-3 pl-5 text-ui text-cream">Still working. Keep this tab open.</p>}
      {onCancel && (
        <button type="button" onClick={onCancel} className="btn-text ml-5 mt-1">
          Stop waiting
        </button>
      )}
    </div>
  );
}

export function Loading({ label, rows = 3 }: { label: string; rows?: number }) {
  return (
    <div>
      <p role="status" className="sr-only">
        {label}
      </p>
      <div aria-hidden className="space-y-3">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="h-16 rounded-panel bg-surface" />
        ))}
      </div>
    </div>
  );
}

export function Empty({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="rounded-panel border border-dashed border-control p-6">
      <p className="text-section font-semibold">{title}</p>
      {children && <p className="mt-1 max-w-[60ch] text-base text-muted">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
