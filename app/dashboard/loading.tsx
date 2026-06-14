export default function DashboardLoading() {
  return (
    <div className="flex-1 flex flex-col justify-between min-h-screen relative bg-background animate-pulse">
      {/* Top Navigation Skeleton */}
      <div className="w-full bg-background/80 backdrop-blur-md sticky top-0 z-20 border-b-2 border-border py-3.5 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-7 w-28 bg-muted rounded-full border-2 border-border" />
          <div className="flex items-center gap-2 border-l-2 border-border pl-3">
            <div className="h-4 w-20 bg-muted rounded" />
            <div className="h-8 w-28 bg-muted rounded-lg border-2 border-border" />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="h-6 w-32 bg-muted rounded-lg border-2 border-border" />
          <div className="h-8 w-8 bg-muted rounded-lg border-2 border-border" />
        </div>
      </div>

      {/* Main Content Skeleton */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 max-w-3xl mx-auto w-full">
        {/* Greeting Skeleton */}
        <div className="text-center mb-10 space-y-3">
          <div className="h-8 w-64 bg-muted rounded-lg border-2 border-border mx-auto" />
          <div className="h-4 w-48 bg-muted rounded mx-auto" />
        </div>

        {/* Suggestion Pills Skeleton */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-9 bg-muted rounded-lg border-2 border-border"
              style={{ width: `${80 + i * 15}px` }}
            />
          ))}
        </div>

        {/* Tone Selector Skeleton */}
        <div className="w-full mb-6">
          <div className="flex gap-2 justify-center">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-8 w-24 bg-muted rounded-lg border-2 border-border"
              />
            ))}
          </div>
        </div>

        {/* Input Area Skeleton */}
        <div className="w-full space-y-4">
          <div className="h-32 w-full bg-muted rounded-xl border-2 border-border" />
          <div className="h-11 w-full bg-muted rounded-lg border-2 border-border" />
        </div>
      </div>
    </div>
  );
}
