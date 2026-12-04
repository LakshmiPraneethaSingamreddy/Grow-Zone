import type { HistoryItem } from "../types";
import { CloseIcon, HistoryIcon, MapPinIcon } from "./Icons";

interface Props {
  open: boolean;
  items: HistoryItem[];
  onClose: () => void;
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

export function HistoryDrawer({ open, items, onClose, onSelect, onClear }: Props) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#10251a]/40 backdrop-blur-[2px]"
      onMouseDown={(event) => event.currentTarget === event.target && onClose()}
    >
      <aside
        className="h-full w-full max-w-md animate-[slideIn_.25s_ease-out] overflow-y-auto bg-[#fbfaf4] p-6 shadow-2xl"
        aria-label="Search history"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#849187]">
              Your garden trail
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#193d2a]">
              Search history
            </h2>
          </div>
          <button
            onClick={onClose}
            className="flex size-10 items-center justify-center rounded-full border border-[#dfe4dc] bg-white text-[#4a6252]"
            aria-label="Close history"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
        {items.length ? (
          <div className="mt-8 space-y-3">
            {items.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelect(item)}
                className="group flex w-full items-center gap-4 rounded-2xl border border-[#e1e5de] bg-white p-4 text-left shadow-sm transition hover:border-[#aac0ae]"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#e9f1e4] text-[#397052]">
                  <MapPinIcon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block text-[#294836]">
                    {item.city}, {item.state}
                  </strong>
                  <span className="mt-1 block text-xs text-[#859087]">
                    {new Date(item.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </span>
                <span className="rounded-full bg-[#f3e8c9] px-2.5 py-1 text-xs font-bold text-[#775d25]">
                  Zone {item.zone}
                </span>
              </button>
            ))}
            <button
              onClick={onClear}
              className="mt-5 w-full rounded-xl border border-[#ded7cb] py-3 text-sm font-semibold text-[#87654c] transition hover:bg-[#f4eee4]"
            >
              Clear history
            </button>
          </div>
        ) : (
          <div className="mt-20 text-center">
            <HistoryIcon className="mx-auto size-10 text-[#aab5ac]" />
            <h3 className="mt-4 font-bold text-[#36503f]">No searches yet</h3>
            <p className="mt-2 text-sm text-[#7c887f]">Locations you explore will appear here.</p>
          </div>
        )}
      </aside>
    </div>
  );
}
