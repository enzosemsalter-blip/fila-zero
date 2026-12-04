import { Skeleton } from "@/components/material/Skeleton";

export default function LugarLoading() {
  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-10 flex flex-col gap-7">
      <Skeleton className="h-6 w-40" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-6 w-1/2" />
        </div>
        <Skeleton className="lg:col-span-5 h-[220px] rounded-[24px]" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <Skeleton className="h-[140px] rounded-[24px]" />
          <Skeleton className="h-[140px] rounded-[24px]" />
        </div>
        <Skeleton className="lg:col-span-5 h-[160px] rounded-[24px]" />
      </div>
    </div>
  );
}
