import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CloseIcon } from "./Icons";

interface Props {
  open: boolean;
  loading: boolean;
  plan: string | null;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
}

export function GardenPlanPanel({
  open,
  loading,
  plan,
  error,
  onClose,
  onRetry,
}: Props) {
  if (!open) return null;

  return (
    <section
      className="mt-5 rounded-3xl border border-[#dce4d7] bg-white p-5 shadow-sm sm:p-7"
      aria-labelledby="garden-plan-title"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#66806e]">
            Your next steps
          </p>
          <h3 id="garden-plan-title" className="mt-1 text-xl font-bold tracking-tight text-[#203b2b]">
            Three-week garden plan
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close garden plan"
          className="rounded-full p-2 text-[#66806e] transition hover:bg-[#f1f5ef] hover:text-[#203b2b]"
        >
          <CloseIcon className="size-5" />
        </button>
      </div>

      {loading ? (
        <div className="mt-6 flex items-center gap-3 text-sm text-[#526b5a]" role="status">
          <span className="size-5 animate-spin rounded-full border-2 border-[#c7d7c9] border-t-[#1f6b45]" />
          Building a plan from your local planting windows…
        </div>
      ) : error ? (
        <div className="mt-5 rounded-2xl bg-[#fff4ed] p-4 text-sm text-[#8a3d22]" role="alert">
          <p>{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 rounded-full border border-[#e7b9a5] px-4 py-2 font-semibold transition hover:bg-white"
          >
            Try again
          </button>
        </div>
      ) : plan ? (
        <>
          <div className="prose prose-sm mt-5 max-w-none text-[#294634] prose-headings:text-[#203b2b] prose-a:text-[#1f6b45] prose-strong:text-[#203b2b] prose-th:text-left">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{plan}</ReactMarkdown>
          </div>
          <div className="mt-5 border-t border-[#e5ebe2] pt-4 text-xs text-[#667a6b]">
            <p className="mt-1">
              We&apos;ve done our best to provide accurate planting dates based on general growing
              guidelines. However, local weather, climate, and soil conditions can affect the ideal
              planting time, so we recommend checking your local conditions before planting.
            </p>
          </div>
        </>
      ) : null}
    </section>
  );
}
