import { Skeleton } from "@/components/material/Skeleton";

export default function MinhaFilaLoading() {
  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-10 flex flex-col gap-7">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-12 w-72" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <Skeleton className="lg:col-span-5 h-[320px] rounded-[24px]" />
        <Skeleton className="lg:col-span-7 h-[320px] rounded-[24px]" />
      </div>
    </div>
  );
}
