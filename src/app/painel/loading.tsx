import { Skeleton } from "@/components/material/Skeleton";

export default function PainelLoading() {
  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-10 flex flex-col gap-7">
      <div className="flex items-center justify-between">
        <Skeleton className="h-12 w-80" />
        <Skeleton className="h-12 w-48" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Skeleton className="h-[150px] rounded-[24px]" />
        <Skeleton className="h-[150px] rounded-[24px]" />
        <Skeleton className="h-[150px] rounded-[24px]" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 flex flex-col gap-3">
          <Skeleton className="h-24 rounded-[22px]" />
          <Skeleton className="h-24 rounded-[22px]" />
          <Skeleton className="h-24 rounded-[22px]" />
        </div>
        <Skeleton className="lg:col-span-4 h-[280px] rounded-[24px]" />
      </div>
    </div>
  );
}
