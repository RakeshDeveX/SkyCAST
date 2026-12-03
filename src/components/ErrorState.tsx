import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react';

interface ErrorStateProps {
  message: string;
  isOffline: boolean;
  onRetry: () => void;
}

export function ErrorState({ message, isOffline, onRetry }: ErrorStateProps) {
  return (
    <section
      role="alert"
      className="glass-card animate-fade-in-up mx-auto my-10 max-w-xl p-8 text-center"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-300/30 bg-rose-500/15">
        {isOffline ? (
          <WifiOff className="h-7 w-7 text-rose-300" aria-hidden="true" />
        ) : (
          <AlertTriangle className="h-7 w-7 text-amber-300" aria-hidden="true" />
        )}
      </div>

      <h2 className="font-display mt-4 text-3xl font-light tracking-wide text-white">
        {isOffline ? 'No Internet Connection' : 'Unable to Load Weather'}
      </h2>
      <p className="mt-2 text-base font-light text-slate-200/80">{message}</p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-2xl border border-sky-300/35 bg-sky-400/18 px-5 py-2 text-base font-light tracking-wide text-white transition-all duration-200 hover:bg-sky-400/28 active:scale-95 focus:outline-none focus:ring-2 focus:ring-sky-400/50"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        <span>Try Again</span>
      </button>
    </section>
  );
}
