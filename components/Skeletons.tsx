function Block({ className }: { className: string }) {
  return (
    <div
      className={`rounded-xl bg-line motion-safe:animate-pulse ${className}`}
    />
  );
}

function Loading({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div role="status" aria-label={label} className={className}>
      {children}
    </div>
  );
}

const range = (length: number) => Array.from({ length }, (_, i) => i);

export function SliderSkeleton() {
  return (
    <Loading label="Loading movies" className="flex gap-5 overflow-hidden">
      {range(8).map((i) => (
        <div
          key={i}
          className="w-44 shrink-0 rounded-xl border border-line bg-card p-3 md:w-60"
        >
          <Block className="aspect-2/3" />
          <Block className="mt-3 h-5 w-3/4" />
          <Block className="mt-3 h-7" />
        </div>
      ))}
    </Loading>
  );
}

export function GenreSkeleton() {
  return (
    <>
      <div className="mb-8 h-14 rounded-xl border border-line bg-surface md:h-26 max-md:pointer-fine:h-60" />
      <SliderSkeleton />
      {/* Keeps the place of the slider controls. */}
      <div className="mt-6 h-15" />
    </>
  );
}

export function TopRatedSkeleton() {
  return (
    <Loading label="Loading top movies" className="grid gap-5 lg:grid-cols-2">
      {range(10).map((i) => (
        <div
          key={i}
          className="flex gap-4 rounded-xl border border-line bg-card p-3 md:gap-6 md:p-4"
        >
          <Block className="aspect-2/3 w-28 shrink-0 self-start md:w-40" />
          <div className="flex-1 space-y-3">
            <Block className="h-7 w-20" />
            <Block className="h-6 w-2/3" />
            <Block className="h-20" />
          </div>
        </div>
      ))}
    </Loading>
  );
}

export function GridSkeleton() {
  return (
    <Loading
      label="Loading results"
      className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5"
    >
      {range(10).map((i) => (
        <Block key={i} className="aspect-2/3" />
      ))}
    </Loading>
  );
}

export function InfoSkeleton() {
  return (
    <Loading
      label="Loading details"
      className="grid gap-5 sm:grid-cols-[12rem_1fr]"
    >
      <Block className="aspect-2/3 w-40 sm:w-full" />
      <div className="space-y-4">
        <Block className="h-7 w-32" />
        <Block className="h-12 w-2/3" />
        <Block className="h-28" />
      </div>
    </Loading>
  );
}

export function DetailsSkeleton() {
  return (
    <Loading label="Loading details" className="page-container space-y-5">
      <Block className="h-[60vh]" />
      <Block className="h-40" />
      <Block className="h-60" />
    </Loading>
  );
}
