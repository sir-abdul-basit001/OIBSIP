import { X } from "lucide-react"

export default function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-md sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title || "Dialog"}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/10 bg-[#17231a] p-5 text-[#f5f5f4] shadow-2xl shadow-black/40 sm:rounded-3xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <h2 className="text-xl font-extrabold text-white">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-[#1d2b20] text-[#a3afa5] transition hover:border-[#b8f52a]/30 hover:bg-[#b8f52a]/10 hover:text-[#b8f52a]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="text-[#f5f5f4]">{children}</div>
      </div>
    </div>
  )
}
