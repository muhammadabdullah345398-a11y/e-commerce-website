export default function Loading() {
  return (
    <div className="bg-ivory flex-1 section-container py-20">
      <div className="space-y-8 animate-pulse">
        <div className="h-10 bg-sand/60 w-64 mx-auto" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="space-y-3">
              <div className="aspect-[3/4] bg-sand/50" />
              <div className="h-3 bg-sand/50 w-1/3" />
              <div className="h-5 bg-sand/50 w-3/4" />
              <div className="h-4 bg-sand/50 w-1/4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
