import { Skeleton } from "@/components/material/Skeleton";

export default function HomeLoading() {
  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 md:px-0 py-10 flex flex-col gap-7">
      <Skeleton className="h-[220px] rounded-[28px]" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        <Skeleton className="lg:col-span-5 h-[300px] rounded-[24px]" />
        <Skeleton className="lg:col-span-7 h-[300px] rounded-[24px]" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Skeleton className="h-[200px] rounded-[24px]" />
        <Skeleton className="h-[200px] rounded-[24px]" />
        <Skeleton className="h-[200px] rounded-[24px]" />
      </div>
    </div>
  );
}
