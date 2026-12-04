export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`fz-skeleton rounded-[16px] ${className}`}
    />
  );
}
