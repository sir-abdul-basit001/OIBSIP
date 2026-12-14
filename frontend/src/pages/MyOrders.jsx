import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ClipboardList, RefreshCw, ArrowRight } from "lucide-react"

import api from "../utils/api"
import Spinner from "../components/Spinner"
import EmptyState from "../components/EmptyState"
import StatusBadge from "../components/StatusBadge"
import { errMsg, formatDate, money, shortId } from "../utils/format"

export default function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const fetchOrders = async () => {
    setLoading(true)
    setError("")

    try {
      const { data } = await api.get("/orders/my")

      const result = data?.data
      const orderList = Array.isArray(result)
        ? result
        : Array.isArray(result?.orders)
          ? result.orders
          : []

      setOrders(orderList)
    } catch (error) {
      console.error("My orders API error:", error)
      setOrders([])
      setError(errMsg(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  if (loading) return <Spinner full />

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-white/[0.08] bg-[#17231a] p-7 text-center">
        <p className="text-sm text-red-400">{error}</p>

        <button
          type="button"
          onClick={fetchOrders}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#b8f52a] px-5 py-2.5 text-sm font-bold text-[#0d1510] transition hover:bg-[#9ed91c]"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No orders yet"
        text="Your orders will show up here."
        actionTo="/menu"
        actionLabel="Order a pizza"
      />
    )
  }

  return (
    <div className="min-h-screen bg-[#0d1510] text-[#f5f5f4]">
      <div className="mb-7">
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-[#b8f52a]">
          Your activity
        </p>

        <h1 className="text-3xl font-extrabold text-white">My orders</h1>

        <p className="mt-2 text-sm text-[#a3afa5]">
          View your orders and follow their delivery progress.
        </p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <Link
            key={order._id}
            to={`/orders/${order._id}`}
            className="group block rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#1d2b20] to-[#17231a] p-4 shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:border-[#b8f52a]/30 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a3afa5]">
                  Order reference
                </p>

                <span className="mt-1 block font-bold text-white">
                  #{shortId(order._id)}
                </span>
              </div>

              <StatusBadge status={order.status} />
            </div>

            <p className="mt-3 text-xs text-[#a3afa5]">
              Placed {formatDate(order.createdAt)}
            </p>

            <p className="mt-3 text-sm leading-6 text-[#d1d5d2]">
              {(Array.isArray(order.items) ? order.items : [])
                .map((item) => `${item.name} x ${item.quantity}`)
                .join(", ")}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
              <span className="text-xs text-[#a3afa5]">
                {order.paymentMethod === "cod"
                  ? "Cash on delivery"
                  : `Online payment: ${order.paymentStatus}`}
              </span>

              <div className="flex items-center gap-3">
                <span className="font-extrabold text-[#b8f52a]">
                  {money(order.total)}
                </span>

                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#b8f52a]/10 text-[#b8f52a] transition group-hover:bg-[#b8f52a] group-hover:text-[#0d1510]">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
