import { ChevronLeft, ChevronRight } from "lucide-react"

export default function Pagination({ page, pages, onChange, onPageChange }) {
  if (!pages || pages <= 1) return null

  const handlePageChange = onPageChange || onChange

  if (!handlePageChange) return null

  const buttonClass =
    "inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#17231a] px-4 py-2.5 text-sm font-semibold text-[#dce8dd] transition hover:border-[#b8f52a]/30 hover:text-[#b8f52a] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-white/10 disabled:hover:text-[#dce8dd]"

  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
      <button
        type="button"
        className={buttonClass}
        disabled={page <= 1}
        onClick={() => handlePageChange(page - 1)}
      >
        <ChevronLeft size={16} />
        Previous
      </button>

      <span className="rounded-xl border border-white/10 bg-[#17231a] px-4 py-2.5 text-sm text-[#a3afa5]">
        Page <span className="font-bold text-[#b8f52a]">{page}</span> of{" "}
        <span className="font-bold text-white">{pages}</span>
      </span>

      <button
        type="button"
        className={buttonClass}
        disabled={page >= pages}
        onClick={() => handlePageChange(page + 1)}
      >
        Next
        <ChevronRight size={16} />
      </button>
    </div>
  )
}
