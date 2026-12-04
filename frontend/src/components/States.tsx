import { LeafIcon, SearchIcon } from "./Icons";

export function PlantSkeletons({ count = 6 }: { count?: number }) {
  return (
    <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="h-[310px] animate-pulse overflow-hidden rounded-[1.4rem] border border-[#e4e8e1] bg-white"
        >
          <div className="h-28 bg-[#e7ece3]" />
          <div className="space-y-4 p-5">
            <div className="h-4 w-20 rounded bg-[#e8ece7]" />
            <div className="h-6 w-2/3 rounded bg-[#e1e6e0]" />
            <div className="h-3 w-1/2 rounded bg-[#eef0ed]" />
            <div className="mt-5 h-12 rounded bg-[#eef0ed]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ filtered = false }: { filtered?: boolean }) {
  return (
    <div className="mt-8 rounded-3xl border border-dashed border-[#cdd8cd] bg-white/60 px-6 py-16 text-center">
      <SearchIcon className="mx-auto size-8 text-[#91a096]" />
      <h3 className="mt-4 text-lg font-bold text-[#34513f]">
        {filtered ? "No matching plants" : "No plants found"}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#77847b]">
        {filtered
          ? "Try a different name or turn off “Plant now.”"
          : "We don’t have recommendations for this location yet."}
      </p>
    </div>
  );
}

export function ErrorState({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="mx-auto mb-12 max-w-xl rounded-3xl border border-[#ead8cc] bg-[#fffaf4] px-6 py-10 text-center shadow-sm">
      <LeafIcon className="mx-auto size-9 text-[#b57a54]" />
      <h2 className="mt-4 text-xl font-bold text-[#5a3e2e]">{message}</h2>
      <p className="mt-2 text-sm text-[#876f61]">Check your search and try again.</p>
      <button
        onClick={retry}
        className="mt-5 rounded-xl bg-[#285f42] px-5 py-2.5 text-sm font-bold text-white"
      >
        Retry
      </button>
    </div>
  );
}
