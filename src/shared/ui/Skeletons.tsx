import { Skeleton } from '@heroui/react';

/** Gray block that pulses while data arrives. */
export function Bone({ className = '' }: { className?: string }) {
  return (
    <Skeleton animationType="pulse" className={`rounded-3xl bg-surface-secondary ${className}`} />
  );
}

export function CardsSkeleton({ count = 4, height = 'h-24' }: { count?: number; height?: string }) {
  return (
    <div className="flex flex-col gap-3">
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
