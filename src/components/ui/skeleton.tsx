import * as React from "react";
import clsx from "clsx";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  h?: string;
  w?: string;
}

export const Skeleton = ({ className, h = "h-4", w = "w-full", ...props }: SkeletonProps) => (
  <div
    className={clsx(
      "animate-pulse rounded-md bg-slate-200 dark:bg-slate-800",
      h,
      w,
      className
    )}
    {...props}
  />
);