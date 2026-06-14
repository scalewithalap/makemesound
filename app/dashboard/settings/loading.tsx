export default function SettingsLoading() {
  return (
    <div className="flex-1 min-h-screen bg-background relative animate-pulse p-6">
      {/* Settings Header Skeleton */}
      <div className="mb-8 space-y-2 max-w-4xl mx-auto">
        <div className="h-8 w-48 bg-muted rounded-lg border-2 border-border" />
        <div className="h-4 w-72 bg-muted rounded" />
      </div>

      {/* Settings Layout Skeleton */}
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-8">
        {/* Sidebar Tabs Skeleton */}
        <div className="w-full md:w-64 shrink-0 flex md:flex-col gap-2 overflow-x-auto md:overflow-x-visible pb-4 md:pb-0">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-10 w-32 md:w-full bg-muted rounded-lg border-2 border-border shrink-0"
            />
          ))}
        </div>

        {/* Content Panel Skeleton */}
        <div className="flex-1 bg-white border-2 border-border rounded-xl shadow-neo p-6 space-y-6">
          <div className="border-b-2 border-border pb-4 space-y-2">
            <div className="h-6 w-36 bg-muted rounded-lg border-2 border-border" />
            <div className="h-4 w-60 bg-muted rounded" />
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="h-4 w-24 bg-muted rounded" />
              <div className="h-10 w-full bg-muted rounded-lg border-2 border-border" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-28 bg-muted rounded" />
              <div className="h-10 w-full bg-muted rounded-lg border-2 border-border" />
            </div>
            <div className="h-12 w-32 bg-muted rounded-lg border-2 border-border pt-2" />
          </div>
        </div>
      </div>
    </div>
  );
}
