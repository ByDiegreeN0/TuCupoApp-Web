import { Skeleton } from '@heroui/react';

/** Gray block that pulses while data arrives. */
export function Bone({ className = '' }: { className?: string }) {
  return (
    <Skeleton animationType="pulse" className={`rounded-3xl bg-surface-secondary ${className}`} />
  );
}

interface CardsSkeletonProps {
  count?: number;
  height?: string;
  /** The same ones as the list that is about to arrive, for example `lg:grid-cols-2`. */
  columns?: string;
}

export function CardsSkeleton({ count = 4, height = 'h-24', columns = '' }: CardsSkeletonProps) {
  return (
    <div className={`grid gap-3 ${columns}`}>
      {Array.from({ length: count }, (_, index) => (
        <Bone key={index} className={`w-full ${height}`} />
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-5">
      <Bone className="h-44 w-full" />
      <Bone className="h-64 w-full" />
    </div>
  );
}
