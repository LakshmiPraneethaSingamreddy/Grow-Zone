import type { PlantCategory } from "../types";
import { SearchIcon } from "./Icons";

export type CategoryFilter = "all" | PlantCategory | "native";
const tabs: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "vegetable", label: "Vegetables" },
  { value: "fruit", label: "Fruits" },
  { value: "herb", label: "Herbs" },
  { value: "tree", label: "Trees" },
  { value: "flower", label: "Flowers" },
  { value: "native", label: "Native Plants" },
];

interface Props {
  category: CategoryFilter;
  onCategory: (value: CategoryFilter) => void;
  plantNow: boolean;
  onPlantNow: (value: boolean) => void;
  filter: string;
  onFilter: (value: string) => void;
}

export function Filters({ category, onCategory, plantNow, onPlantNow, filter, onFilter }: Props) {
  return (
    <div className="mt-10">
      <div className="hide-scrollbar flex gap-1 overflow-x-auto border-b border-[#dfe4da]">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => onCategory(tab.value)}
            className={`relative shrink-0 px-4 py-3 text-sm font-semibold transition ${category === tab.value ? "text-[#1d6040]" : "text-[#728077] hover:text-[#395844]"}`}
          >
            {tab.label}
            {category === tab.value && (
              <span className="absolute inset-x-2 bottom-[-1px] h-0.5 rounded-full bg-[#2c7650]" />
            )}
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-[-0.035em] text-[#1e3e2c]">
            {tabs.find((tab) => tab.value === category)?.label} for your garden
          </h2>
          <p className="mt-1 text-sm text-[#7b897f]">Recommendations based on your local season</p>
        </div>
        <div className="flex flex-col gap-3 xs:flex-row sm:flex-row">
          <label className="flex h-11 items-center gap-2 rounded-xl border border-[#d9e1d7] bg-white px-3 text-sm shadow-sm focus-within:border-[#7aa084]">
            <SearchIcon className="size-4 text-[#839087]" />
            <input
              value={filter}
              onChange={(event) => onFilter(event.target.value)}
              placeholder="Filter plants"
              className="w-full bg-transparent outline-none sm:w-32"
            />
          </label>
          <button
            onClick={() => onPlantNow(!plantNow)}
            role="switch"
            aria-checked={plantNow}
            className="flex h-11 items-center justify-between gap-3 rounded-xl border border-[#d9e1d7] bg-white px-3 text-sm font-semibold text-[#3b5644] shadow-sm"
          >
            Plant now
            <span
              className={`relative h-6 w-11 rounded-full transition ${plantNow ? "bg-[#2b7750]" : "bg-[#ccd4cd]"}`}
            >
              <span
                className={`absolute top-1 size-4 rounded-full bg-white shadow transition ${plantNow ? "left-6" : "left-1"}`}
              />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
