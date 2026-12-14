import { useCallback, useEffect, useState } from "react"
import { Link, useParams, useSearchParams } from "react-router-dom"
import toast from "react-hot-toast"
import { ArrowLeft, Check, RefreshCw } from "lucide-react"

import api from "../utils/api"
import Spinner from "../components/Spinner"
import StatusBadge from "../components/StatusBadge"
import PayNowButton from "../components/PayNowButton"
import {
  STATUS_FLOW,
  errMsg,
  formatDate,
  money,
  shortId,
} from "../utils/format"

export default function OrderTracking() {
  const { id } = useParams()
  const [params] = useSearchParams()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [cancelling, setCancelling] = useState(false)

  const load = useCallback(
    async (silent = false) => {
      try {
        const { data } = await api.get(`/orders/${id}`)
        const result = data?.data?.order || data?.data

        if (!result || !result._id) {
          throw new Error("Invalid order response from server.")
        }

        setOrder(result)
        setError("")
      } catch (err) {
        if (!silent) {
          setOrder(null)
          setError(errMsg(err))
        }
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [id],
  )

  useEffect(() => {
    load(false)
  }, [load])

  useEffect(() => {
    if (!order || ["Delivered", "Cancelled"].includes(order.status)) {
      return
    }

    const interval = setInterval(() => {
      load(true)
    }, 15000)

    return () => clearInterval(interval)
  }, [order?.status, load])

  const cancel = async () => {
    if (!window.confirm("Cancel this order?")) return

    setCancelling(true)

    try {
      const { data } = await api.patch(`/orders/${id}/cancel`)
      const updatedOrder = data?.data?.order || data?.data

      if (!updatedOrder?._id) {
        throw new Error("Invalid order response from server.")
      }

      setOrder(updatedOrder)
      toast.success("Order cancelled")
    } catch (err) {
      toast.error(errMsg(err))
    } finally {
      setCancelling(false)
    }
  }

  if (loading) return <Spinner full />

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl py-12 text-center">
        <div className="rounded-3xl border border-white/10 bg-[#17231a] p-8 shadow-xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10">
            <RefreshCw className="h-6 w-6 text-red-400" />
          </div>

          <h2 className="mb-2 text-xl font-extrabold text-white">
            Unable to load order
          </h2>

          <p className="mb-6 text-sm text-red-400">
            {error || "Order could not be found."}
          </p>

          <Link
            to="/orders"
            className="inline-flex items-center gap-2 rounded-xl bg-[#b8f52a] px-5 py-3 text-sm font-bold text-[#17200f] transition hover:bg-[#9ed91c]"
          >
            <ArrowLeft size={16} />
            Back to my orders
          </Link>
        </div>
      </div>
    )
  }

  const cancelled = order.status === "Cancelled"
  const stepIndex = STATUS_FLOW.indexOf(order.status)

  const needsPayment =
    order.paymentMethod === "razorpay" &&
    order.paymentStatus !== "paid" &&
    !cancelled

  return (
    <div className="mx-auto max-w-3xl space-y-5 text-[#f5f5f4]">
      <Link
        to="/orders"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#a3afa5] transition hover:text-[#b8f52a]"
      >
        <ArrowLeft className="h-4 w-4" />
        My orders
      </Link>

      {/* Order details and delivery progress */}
      <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#1d2b20] to-[#17231a] p-5 shadow-xl shadow-black/20 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b8f52a]">
              Order details
            </p>

            <h1 className="mt-1 text-2xl font-extrabold text-white">
              #{shortId(order._id)}
            </h1>
          </div>

          <StatusBadge status={order.status} />
        </div>

        <p className="mt-2 text-sm text-[#a3afa5]">
          Placed {formatDate(order.createdAt)}
        </p>

        <div className="my-6 border-t border-white/10" />

        {cancelled ? (
          <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm font-medium text-red-300">
            This order was cancelled.
          </p>
        ) : (
          <div>
            <h2 className="mb-6 font-bold text-white">Delivery progress</h2>

            <ol className="space-y-5">
              {STATUS_FLOW.map((status, index) => {
                const done = stepIndex >= 0 && index <= stepIndex
                const current = index === stepIndex

                return (
                  <li key={status} className="flex items-center gap-4">
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border text-xs font-bold transition ${
                        done
                          ? "border-[#b8f52a] bg-[#b8f52a] text-[#17200f] shadow-lg shadow-[#b8f52a]/10"
                          : "border-white/10 bg-white/[0.04] text-[#718075]"
                      }`}
                    >
                      {done ? <Check className="h-4 w-4" /> : index + 1}
                    </span>

                    <div>
                      <span
                        className={`text-sm ${
                          current
                            ? "font-bold text-[#b8f52a]"
                            : done
                              ? "font-semibold text-[#dce8dd]"
                              : "text-[#718075]"
                        }`}
                      >
                        {status}
                      </span>

                      {current && (
                        <p className="mt-0.5 text-xs text-[#a3afa5]">
                          Current order status
                        </p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        )}
      </section>

      {/* Pending payment */}
      {needsPayment && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#b8f52a]/20 bg-[#b8f52a]/[0.06] p-5">
          <div>
            <p className="font-bold text-white">Payment pending</p>

            <p className="mt-1 text-sm text-[#a3afa5]">
              Complete the payment to confirm your order.
            </p>
          </div>

          <PayNowButton
            order={order}
            autoStart={params.get("pay") === "1"}
            onPaid={(updatedOrder) =>
              setOrder((previous) => ({
                ...previous,
                ...updatedOrder,
              }))
            }
          />
        </section>
      )}

      {/* Order summary */}
      <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#1d2b20] to-[#17231a] p-5 shadow-xl shadow-black/20 sm:p-7">
        <h2 className="mb-5 text-lg font-extrabold text-white">
          Order summary
        </h2>

        <div className="space-y-4">
          {(order.items || []).map((item, index) => (
            <div
              key={item._id || item.pizza || index}
              className="flex justify-between gap-3 text-sm"
            >
              <span className="text-[#a3afa5]">
                {item.name} x {item.quantity}
              </span>

              <span className="font-semibold text-[#dce8dd]">
                {money(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="my-5 border-t border-white/10" />

        <div className="space-y-3 text-sm">
          <div className="flex justify-between text-[#a3afa5]">
            <span>Subtotal</span>
            <span className="text-[#dce8dd]">{money(order.subtotal)}</span>
          </div>

          <div className="flex justify-between text-[#a3afa5]">
            <span>Delivery fee</span>
            <span className="text-[#dce8dd]">{money(order.deliveryFee)}</span>
          </div>
        </div>

        <div className="my-5 border-t border-white/10" />

        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold text-[#dce8dd]">Total</span>

          <span className="text-2xl font-extrabold text-[#b8f52a]">
            {money(order.total)}
          </span>
        </div>

        <div className="mt-5 space-y-3 border-t border-white/10 pt-5 text-sm">
          <p className="text-[#a3afa5]">
            Payment:{" "}
            <span className="font-semibold text-[#dce8dd]">
              {order.paymentMethod === "cod"
                ? "Cash on delivery"
                : `Online (${order.paymentStatus})`}
            </span>
          </p>

          <p className="text-[#a3afa5]">
            Address:{" "}
            <span className="text-[#dce8dd]">{order.deliveryAddress}</span>
          </p>

          <p className="text-[#a3afa5]">
            Phone: <span className="text-[#dce8dd]">{order.phone}</span>
          </p>
        </div>
      </section>

      {/* Cancel order */}
      {order.status === "Pending" && (
        <button
          type="button"
          className="rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-3 text-sm font-bold text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={cancel}
          disabled={cancelling}
        >
          {cancelling ? "Cancelling..." : "Cancel order"}
        </button>
      )}
    </div>
  )
}
