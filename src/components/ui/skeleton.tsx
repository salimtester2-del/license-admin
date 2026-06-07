import React from "react"

interface SkeletonProps
  extends React.HTMLAttributes<HTMLDivElement> {
  count?: number
}

export function Skeleton({ count = 1, className = "", ...props }: SkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`bg-slate-200 dark:bg-slate-800 rounded animate-pulse h-10 ${className}`}
          {...props}
        />
      ))}
    </>
  )
}

export function SkeletonTable({
  rows = 5,
  columns = 4,
}: {
  rows?: number
  columns?: number
}) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4">
          {Array.from({ length: columns }).map((_, j) => (
            <Skeleton key={j} className="flex-1" />
          ))}
        </div>
      ))}
    </div>
  )
}
