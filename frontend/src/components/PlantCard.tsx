import type { DisplayPlant, Plant } from "../types";
import { harvestLabel } from "../format";
import { ArrowIcon, LeafIcon } from "./Icons";

const styles: Record<string, { bg: string; text: string; accent: string }> = {
  vegetable: { bg: "bg-[#e5f1e5]", text: "text-[#2a6844]", accent: "bg-[#4f8b5b]" },
  fruit: { bg: "bg-[#fbe9dc]", text: "text-[#a45231]", accent: "bg-[#df7952]" },
  herb: { bg: "bg-[#dff1ec]", text: "text-[#277265]", accent: "bg-[#469482]" },
  tree: { bg: "bg-[#eee6da]", text: "text-[#775736]", accent: "bg-[#93704b]" },
  flower: { bg: "bg-[#f3e3ee]", text: "text-[#8a4c77]", accent: "bg-[#b46b9a]" },
  native: { bg: "bg-[#f6edcf]", text: "text-[#8a6b20]", accent: "bg-[#d0a83d]" },
};

const isNative = (plant: DisplayPlant) => plant.category === "native";

export function PlantCard({
  plant,
  onClick,
  onAsk,
}: {
  plant: DisplayPlant;
  onClick: () => void;
  onAsk: () => void;
}) {
  const style = styles[plant.category];
  const standard = !isNative(plant) ? (plant as Plant) : null;
  return (
    <article className="group flex min-h-[350px] flex-col overflow-hidden rounded-[1.4rem] border border-[#e2e6df] bg-[#fffefa] shadow-[0_5px_18px_rgba(45,66,49,.055)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(45,66,49,.12)]">
      <button onClick={onClick} className="flex flex-1 flex-col text-left">
        <div className={`relative h-[7.2rem] w-full overflow-hidden ${style.bg}`}>
          <div className="absolute -right-5 -top-8 size-28 rounded-full border-[18px] border-white/30" />
          <div className="absolute bottom-4 left-5 flex size-14 items-center justify-center rounded-2xl bg-white/80 shadow-sm">
            <LeafIcon className={`size-7 ${style.text}`} />
          </div>
          {standard?.plantNow && (
            <span className="absolute right-4 top-4 rounded-full bg-[#266b48] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white">
              Plant now
            </span>
          )}
          {isNative(plant) && (
            <span className="absolute right-4 top-4 rounded-full bg-[#d3a83e] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#4f3a0b]">
              Native
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <span
            className={`mb-3 w-fit rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${style.bg} ${style.text}`}
          >
            {isNative(plant) ? plant.type : plant.category}
          </span>
          <h3 className="text-xl font-bold tracking-[-0.025em] text-[#1b3b2a]">{plant.name}</h3>
          <p className="mt-1 text-xs italic text-[#849087]">{plant.scientificName}</p>
          <div className="mt-5 border-t border-[#edf0eb] pt-4">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#98a198]">
              {isNative(plant) ? "Bloom season" : "Planting window"}
            </p>
            <p className="mt-1.5 line-clamp-2 text-sm font-medium leading-5 text-[#45604e]">
              {isNative(plant) ? plant.bloomSeason : plant.plantingWindow}
            </p>
            {standard && harvestLabel(standard) && (
              <p className="mt-2 text-xs font-semibold text-[#9a6842]">{harvestLabel(standard)}</p>
            )}
          </div>
          <span className="mt-auto flex items-center justify-end gap-1 pt-4 text-xs font-bold text-[#2b6e4a] opacity-0 transition group-hover:opacity-100">
            View guide <ArrowIcon className="size-3.5" />
          </span>
        </div>
      </button>
      <div className="px-5 pb-5">
        <button
          type="button"
          onClick={onAsk}
          className="w-full rounded-xl border border-[#cadbc9] bg-[#f2f7ef] px-3 py-2.5 text-xs font-bold text-[#2b6e4a] transition hover:border-[#93b397] hover:bg-[#eaf3e7]"
        >
          Ask about this plant
        </button>
      </div>
    </article>
  );
}