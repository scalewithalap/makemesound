export default function ConversationLoading() {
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

      {/* Messages Skeleton */}
      <div className="flex-1 overflow-y-auto px-6 py-8 max-w-4xl mx-auto w-full space-y-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-3">
            {/* Original text skeleton */}
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-muted border-2 border-border shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-24 bg-muted rounded" />
                <div className="h-20 w-full bg-muted rounded-xl border-2 border-border" />
              </div>
            </div>
            {/* Translated text skeleton */}
            <div className="flex items-start gap-3 pl-9">
              <div className="flex-1 space-y-2">
                <div className="h-3 w-32 bg-muted rounded" />
                <div className="h-24 w-full bg-muted rounded-xl border-2 border-border" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Input Area Skeleton */}
      <div className="sticky bottom-0 bg-background border-t-2 border-border px-6 py-4">
        <div className="max-w-3xl mx-auto space-y-3">
          <div className="h-28 w-full bg-muted rounded-xl border-2 border-border" />
          <div className="h-11 w-full bg-muted rounded-lg border-2 border-border" />
        </div>
      </div>
    </div>
  );
}
