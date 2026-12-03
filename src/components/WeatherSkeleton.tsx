export function WeatherSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading live weather" className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Hero skeleton */}
        <div className="glass-card skeleton-shimmer p-8 lg:col-span-5">
          <div className="h-3.5 w-40 rounded-full bg-white/10" />
          <div className="mt-4 h-10 w-52 rounded-xl bg-white/15" />
          <div className="mt-2 h-4 w-32 rounded-full bg-white/10" />
          <div className="mt-8 flex items-center justify-between">
            <div className="h-24 w-36 rounded-2xl bg-white/15" />
            <div className="h-28 w-28 rounded-[26px] bg-white/10" />
          </div>
          <div className="mt-8 h-4 w-full rounded-full bg-white/10" />
        </div>

        {/* Hourly skeleton */}
        <div className="glass-card skeleton-shimmer p-6 lg:col-span-7">
          <div className="h-3.5 w-48 rounded-full bg-white/10" />
          <div className="mt-5 flex gap-3 overflow-hidden">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="h-28 w-20 shrink-0 rounded-2xl bg-white/10" />
            ))}
          </div>
          <div className="mt-6 h-44 w-full rounded-2xl bg-white/10" />
        </div>
      </div>

      {/* Daily + AQI + Sun */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-card skeleton-shimmer p-6 lg:col-span-6">
          <div className="h-3.5 w-36 rounded-full bg-white/10" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="h-9 w-full rounded-xl bg-white/10" />
            ))}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="glass-card skeleton-shimmer h-56 p-6" />
          <div className="glass-card skeleton-shimmer h-52 p-6" />
        </div>
      </div>

      {/* Metrics skeleton */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="glass-card skeleton-shimmer h-36 p-5" />
        ))}
      </div>
    </div>
  );
}
