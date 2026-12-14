import { STATUS_COLOR } from "../utils/format"

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
        STATUS_COLOR[status] ||
        "border border-white/10 bg-white/5 text-[#a3afa5]"
      }`}
    >
      {status || "Unknown"}
    </span>
  )
}
