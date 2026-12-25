import React from 'react';

const ShimmerBlock: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse rounded-xl bg-slate-900/[0.06] ${className}`} />
);

/**
 * Frosted-glass skeleton preloader matching the exact 2+4 Bento layout
 * while initial live telemetry is being fetched.
 */
export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="ambient-canvas min-h-screen lg:h-screen lg:overflow-hidden flex flex-col justify-between p-3.5 sm:p-5 xl:p-6 gap-3 xl:gap-4">
      {/* Header Skeleton */}
      <header className="flex items-center justify-between gap-3 shrink-0 px-0.5">
        <div className="flex items-center gap-3">
          <ShimmerBlock className="w-16 h-8 rounded-xl" />
          <ShimmerBlock className="w-10 h-8 rounded-xl" />
          <ShimmerBlock className="w-40 h-5 rounded-lg" />
        </div>
        <ShimmerBlock className="w-44 h-9 rounded-full" />
      </header>

      {/* Main 2-Row Bento Skeleton */}
      <main className="flex-1 min-h-0 flex flex-col gap-3 xl:gap-4">
        {/* Top Row */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 xl:gap-4 items-stretch">
          {/* Campus Overview Skeleton */}
          <section className="lg:col-span-7 xl:col-span-8 glass-card rounded-[24px] sm:rounded-[28px] p-5 xl:p-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="self-stretch flex flex-col justify-between">
              <div className="space-y-2">
                <ShimmerBlock className="w-24 h-3" />
                <ShimmerBlock className="w-40 h-5" />
              </div>
              <ShimmerBlock className="hidden lg:block w-36 h-32 rounded-3xl" />
            </div>

            <div className="w-40 h-40 rounded-full bg-white/60 border border-white/90 flex items-center justify-center">
              <ShimmerBlock className="w-28 h-28 rounded-full" />
            </div>

            <div className="w-full md:w-48 xl:w-60 space-y-3">
              <ShimmerBlock className="w-full h-7" />
              <ShimmerBlock className="w-full h-7" />
              <ShimmerBlock className="w-full h-7" />
            </div>
          </section>

          {/* Weather Skeleton */}
          <section className="lg:col-span-5 xl:col-span-4 glass-card rounded-[24px] sm:rounded-[28px] p-5 xl:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShimmerBlock className="w-9 h-9 rounded-2xl" />
                <div className="space-y-1.5">
                  <ShimmerBlock className="w-20 h-4" />
                  <ShimmerBlock className="w-28 h-3" />
                </div>
              </div>
              <ShimmerBlock className="w-14 h-5 rounded-full" />
            </div>

            <div className="flex items-center justify-between gap-4 my-2">
              <div className="flex items-center gap-3">
                <ShimmerBlock className="w-14 h-14 rounded-2xl" />
                <div className="space-y-2">
                  <ShimmerBlock className="w-20 h-9" />
                  <ShimmerBlock className="w-24 h-3" />
                </div>
              </div>
              <div className="space-y-1.5">
                <ShimmerBlock className="w-28 h-6" />
                <ShimmerBlock className="w-28 h-6" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-900/[0.06]">
              <ShimmerBlock className="h-8" />
              <ShimmerBlock className="h-8" />
              <ShimmerBlock className="h-8" />
            </div>
          </section>
        </div>

        {/* Bottom Row: 4 Card Skeletons */}
        <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 xl:gap-4 items-stretch">
          {[0, 1, 2, 3].map((idx) => (
            <section
              key={idx}
              className="glass-card rounded-[24px] sm:rounded-[28px] p-5 xl:p-6 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShimmerBlock className="w-9 h-9 rounded-2xl" />
                  <div className="space-y-1.5">
                    <ShimmerBlock className="w-20 h-4" />
                    <ShimmerBlock className="w-24 h-3" />
                  </div>
                </div>
                <ShimmerBlock className="w-14 h-5 rounded-full" />
              </div>

              <div className="my-3 space-y-2.5">
                <ShimmerBlock className="w-24 h-9" />
                <ShimmerBlock className="w-full h-2 rounded-full" />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-900/[0.06]">
                <ShimmerBlock className="h-8" />
                <ShimmerBlock className="h-8" />
              </div>
            </section>
          ))}
        </div>
      </main>

      {/* Bottom Dock Skeleton */}
      <footer className="shrink-0 flex items-center justify-center">
        <ShimmerBlock className="w-full max-w-xl h-10 rounded-full" />
      </footer>
    </div>
  );
};
