import { Loader2 } from "lucide-react"

export default function Spinner({ full }) {
  return (
    <div
      className={`flex items-center justify-center ${
        full ? "min-h-[60vh]" : "py-10"
      }`}
    >
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-9 w-9 animate-spin text-[#b8f52a]" />

        <p className="text-xs font-medium tracking-wide text-[#a3afa5]">
          Loading...
        </p>
      </div>
    </div>
  )
}
