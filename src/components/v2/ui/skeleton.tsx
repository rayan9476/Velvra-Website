import { cn } from "@/lib/v2/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-[2px] bg-[#EBE5DC]", className)}
      {...props}
    />
  );
}

export { Skeleton };
