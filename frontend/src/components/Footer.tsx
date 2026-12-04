import { SproutIcon } from "./Icons";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[#dfe4da] bg-[#f2f1e8] px-5 py-10 text-[#657369]">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 font-bold text-[#315440]">
            <SproutIcon className="size-5" /> GrowZone
          </div>
          <p className="mt-2 text-xs">Guidance only. Microclimate and soil matter.</p>
        </div>
        <p className="max-w-xl text-xs leading-5 sm:text-right">
          <strong className="text-[#506056]">Data sources:</strong> USDA hardiness zones (via
          PRISM/phzmapi), Open-Meteo, GBIF, USDA PLANTS.
        </p>
      </div>
    </footer>
  );
}
