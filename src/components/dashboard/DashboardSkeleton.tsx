import { Card } from '../ui/Card';

export function DashboardSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading dashboard">
      <div className="bg-white border border-[#E2E4E9] rounded-[8px] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 xl:divide-x divide-[#E2E4E9]">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="p-5 space-y-3">
            <div className="h-3.5 w-24 bg-[#E2E4E9] rounded-[4px] animate-pulse" />
            <div className="h-7 w-32 bg-[#E2E4E9] rounded-[4px] animate-pulse" />
            <div className="h-3 w-36 bg-[#ECEEF2] rounded-[4px] animate-pulse" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-8 p-5">
          <div className="h-4 w-48 bg-[#E2E4E9] rounded-[4px] animate-pulse mb-2" />
          <div className="h-3 w-32 bg-[#ECEEF2] rounded-[4px] animate-pulse mb-6" />
          <div className="h-[260px] w-full bg-[#F8F9FB] border border-[#E2E4E9] rounded-[6px] animate-pulse" />
        </Card>
        <Card className="xl:col-span-4 p-5 space-y-4">
          <div className="h-4 w-32 bg-[#E2E4E9] rounded-[4px] animate-pulse" />
          {[0, 1, 2, 3, 4].map((idx) => (
            <div key={idx} className="space-y-2 py-1">
              <div className="flex justify-between gap-3">
                <div className="h-3.5 w-3/5 bg-[#E2E4E9] rounded-[4px] animate-pulse" />
                <div className="h-3.5 w-14 bg-[#ECEEF2] rounded-[4px] animate-pulse" />
              </div>
              <div className="h-1 w-full bg-[#ECEEF2] rounded-full animate-pulse" />
            </div>
          ))}
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-8 p-5 space-y-3">
          <div className="h-4 w-28 bg-[#E2E4E9] rounded-[4px] animate-pulse mb-4" />
          {[0, 1, 2, 3, 4].map((idx) => (
            <div key={idx} className="h-8 w-full bg-[#F8F9FB] rounded-[4px] animate-pulse" />
          ))}
        </Card>
        <Card className="xl:col-span-4 p-5 space-y-3 border-[#DED6EE]">
          <div className="h-4 w-24 bg-[#E2E4E9] rounded-[4px] animate-pulse" />
          <div className="h-24 w-full bg-[#F4F1FA] rounded-[6px] animate-pulse" />
          <div className="h-3 w-3/4 bg-[#ECEEF2] rounded-[4px] animate-pulse" />
          <div className="h-3 w-2/3 bg-[#ECEEF2] rounded-[4px] animate-pulse" />
        </Card>
      </div>
    </div>
  );
}
