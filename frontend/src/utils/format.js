export const APP_NAME = import.meta.env.VITE_APP_NAME || "PizzaGo"

export const CURRENCY = "PKR"

/* Currency formatting */
export const money = (amount) => {
  const value = Number(amount || 0)

  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)
}

/* Date formatting */
export const formatDate = (date) => {
  if (!date) return "N/A"

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return "N/A"

  return parsedDate.toLocaleString("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  })
}

/* Short ID formatting */
export const shortId = (id) =>
  String(id || "")
    .slice(-6)
    .toUpperCase()

/* API error messages */
export const errMsg = (error) =>
  error?.response?.data?.message ||
  (error?.request
    ? "Cannot reach the server. Please try again."
    : error?.message || "Something went wrong")

/* Order status progression */
export const STATUS_FLOW = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
]

/* Allowed next order statuses */
export const NEXT_STATUS = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Preparing", "Cancelled"],
  Preparing: ["Out for Delivery", "Cancelled"],
  "Out for Delivery": ["Delivered", "Cancelled"],
  Delivered: [],
  Cancelled: [],
}

/* Dark theme status colors */
export const STATUS_COLOR = {
  Pending: "border border-amber-500/20 bg-amber-500/10 text-amber-400",

  Confirmed: "border border-blue-500/20 bg-blue-500/10 text-blue-400",

  Preparing: "border border-purple-500/20 bg-purple-500/10 text-purple-400",

  "Out for Delivery": "border border-cyan-500/20 bg-cyan-500/10 text-cyan-400",

  Delivered: "border border-[#b8f52a]/20 bg-[#b8f52a]/10 text-[#b8f52a]",

  Cancelled: "border border-red-500/20 bg-red-500/10 text-red-400",
}
