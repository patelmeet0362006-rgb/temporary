import { Card } from '../ui/Card';

/** Mirrors the final dashboard geometry so nothing shifts when data lands. */
export function DashboardSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-ink rounded-panel p-5 sm:p-6 space-y-6">
          <div className="skeleton h-3 w-24 bg-on-ink-line!" />
          <div className="skeleton h-9 w-44 bg-on-ink-line!" />
          <div className="skeleton h-3 w-40 bg-on-ink-line!" />
        </div>
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[0, 1, 2].map((idx) => (
            <Card key={idx} className="p-5 space-y-3.5">
              <div className="skeleton h-3.5 w-24" />
              <div className="skeleton h-6 w-28" />
              <div className="skeleton h-3 w-32" />
            </Card>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-8 p-5">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="space-y-2">
              <div className="skeleton h-4 w-48" />
              <div className="skeleton h-3 w-32" />
            </div>
            <div className="skeleton h-8 w-28" />
          </div>
          <div className="skeleton h-[260px] sm:h-[280px] w-full" />
        </Card>
        <Card className="xl:col-span-4 p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="skeleton h-4 w-32" />
              <div className="skeleton h-3 w-40" />
            </div>
            <div className="skeleton h-6 w-7 rounded-full!" />
          </div>
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="space-y-2 py-1">
              <div className="flex justify-between gap-3">
                <div className="skeleton h-3.5 w-3/5" />
                <div className="skeleton h-3.5 w-14" />
              </div>
              <div className="skeleton h-1 w-full rounded-full!" />
            </div>
          ))}
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-8 p-5 space-y-3">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="space-y-2">
              <div className="skeleton h-4 w-28" />
              <div className="skeleton h-3 w-52" />
            </div>
            <div className="skeleton h-9 w-48" />
          </div>
          {[0, 1, 2, 3, 4].map((idx) => (
            <div key={idx} className="skeleton h-9 w-full" />
          ))}
        </Card>
        <Card className="xl:col-span-4 p-5 space-y-3 border-champagne-border">
          <div className="flex items-center gap-2.5">
            <div className="skeleton h-8 w-8" />
            <div className="space-y-1.5">
              <div className="skeleton h-4 w-24" />
              <div className="skeleton h-3 w-32" />
            </div>
          </div>
          <div className="skeleton h-24 w-full bg-champagne-soft!" />
          <div className="skeleton h-3 w-3/4" />
          <div className="skeleton h-3 w-2/3" />
        </Card>
      </div>
    </div>
  );
}
