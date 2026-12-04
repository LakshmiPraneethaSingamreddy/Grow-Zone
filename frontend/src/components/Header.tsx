import { HistoryIcon, SproutIcon } from "./Icons";

export function Header({ onHistory }: { onHistory: () => void }) {
  return (
    <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
      <a href="#" className="flex items-center gap-2.5 text-[#173f2a]" aria-label="GrowZone home">
        <span className="flex size-10 items-center justify-center rounded-xl bg-[#1f6b45] text-white shadow-[0_5px_16px_rgba(31,107,69,.22)]">
          <SproutIcon className="size-6" />
        </span>
        <span className="text-xl font-bold tracking-[-0.04em]">GrowZone</span>
      </a>
      <button
        onClick={onHistory}
        className="flex items-center gap-2 rounded-full border border-[#dce4d7] bg-white/75 px-4 py-2.5 text-sm font-semibold text-[#31543f] shadow-sm backdrop-blur transition hover:border-[#9fbaa7] hover:bg-white"
      >
        <HistoryIcon className="size-4" />
        <span className="hidden sm:inline">Search history</span>
        <span className="sm:hidden">History</span>
      </button>
    </header>
  );
}
