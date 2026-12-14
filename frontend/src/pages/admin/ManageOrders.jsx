import { Fragment, useCallback, useEffect, useState } from "react"
import toast from "react-hot-toast"
import {
  ClipboardList,
  ChevronDown,
  RefreshCw,
  ShoppingBag,
} from "lucide-react"

import api from "../../utils/api"
import Spinner from "../../components/Spinner"
import Pagination from "../../components/Pagination"
import StatusBadge from "../../components/StatusBadge"
import {
  NEXT_STATUS,
  STATUS_FLOW,
  errMsg,
  formatDate,
  money,
  shortId,
} from "../../utils/format"

export default function ManageOrders() {
  const [orders, setOrders] = useState([])
  const [meta, setMeta] = useState({ page: 1, pages: 1 })
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState("")
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [open, setOpen] = useState(null)

  const load = useCallback(async () => {
    try {
      const params = { page, limit: 15 }

      if (status) params.status = status

      const { data } = await api.get("/orders", { params })
      const responseData = data?.data || {}

      const rows = Array.isArray(responseData)
        ? responseData
        : responseData.orders || []

      setOrders(rows)
      setMeta({
        page: responseData.page || page,
        pages: responseData.pages || 1,
      })
    } catch (error) {
      toast.error(errMsg(error))
    } finally {
      setLoading(false)
    }
  }, [page, status])

  useEffect(() => {
    setLoading(true)
    load()
  }, [load])

  const changeStatus = async (order, nextStatus) => {
    if (nextStatus === "Cancelled") {
      const confirmed = window.confirm(
        "Are you sure you want to cancel this order?",
      )

      if (!confirmed) return
    }

    try {
      setBusyId(order._id)

      const { data } = await api.patch(`/orders/${order._id}/status`, {
        status: nextStatus,
      })

      toast.success("Order status updated successfully.")

      if (data?.data?.emailSent === false) {
        toast("Order updated, but the email notification could not be sent.")
      }

      await load()
    } catch (error) {
      toast.error(errMsg(error))
    } finally {
      setBusyId(null)
    }
  }

  const handleFilter = (value) => {
    setPage(1)
    setStatus(value)
    setOpen(null)
  }

  return (
    <div className="space-y-7 text-white">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b8f52a]">
            Store management
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Manage Orders
          </h1>

          <p className="mt-2 text-sm text-[#a3afa5]">
            Track customer orders and update their status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setLoading(true)
            load()
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#17231a] px-4 py-3 text-sm font-semibold text-[#dce8dd] transition hover:border-[#b8f52a]/30 hover:text-[#b8f52a]"
        >
          <RefreshCw size={16} />
          Refresh orders
        </button>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#17231a] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-white">Order list</h2>
            <p className="mt-1 text-xs text-[#a3afa5]">
              Filter orders by their current status.
            </p>
          </div>

          <select
            value={status}
            onChange={(event) => handleFilter(event.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#0d1510] px-4 py-3 text-sm text-white outline-none transition focus:border-[#b8f52a] sm:w-56"
          >
            <option value="">All statuses</option>
            {STATUS_FLOW.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Spinner full />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#17231a] px-5 py-16 text-center">
          <ShoppingBag size={38} className="mx-auto text-[#718075]" />

          <h3 className="mt-4 font-semibold text-white">No orders found</h3>

          <p className="mt-2 text-sm text-[#a3afa5]">
            There are no orders matching this filter.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#17231a] shadow-lg shadow-black/10">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#1d2b20] text-xs uppercase tracking-wider text-[#a3afa5]">
                  <tr>
                    <th className="px-5 py-4 font-medium">Order</th>
                    <th className="px-5 py-4 font-medium">Customer</th>
                    <th className="px-5 py-4 font-medium">Date</th>
                    <th className="px-5 py-4 font-medium">Total</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Update status</th>
                    <th className="px-5 py-4 text-right font-medium">
                      Details
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => {
                    const customer = order.user || order.customer || {}
                    const nextStatuses = NEXT_STATUS[order.status] || []

                    return (
                      <Fragment key={order._id}>
                        <tr className="border-t border-white/[0.06] transition hover:bg-white/[0.025]">
                          <td className="px-5 py-4 text-sm font-semibold text-white">
                            #{shortId(order._id)}
                          </td>

                          <td className="px-5 py-4">
                            <p className="text-sm font-medium text-white">
                              {customer.name || "Customer"}
                            </p>
                            <p className="mt-1 text-xs text-[#718075]">
                              {customer.email || "No email"}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-xs text-[#a3afa5]">
                            {formatDate(order.createdAt)}
                          </td>

                          <td className="px-5 py-4 text-sm font-bold text-[#b8f52a]">
                            {money(order.total)}
                          </td>

                          <td className="px-5 py-4">
                            <StatusBadge status={order.status} />
                          </td>

                          <td className="px-5 py-4">
                            {nextStatuses.length > 0 ? (
                              <select
                                value=""
                                disabled={busyId === order._id}
                                onChange={(event) => {
                                  if (event.target.value) {
                                    changeStatus(order, event.target.value)
                                  }
                                }}
                                className="max-w-40 rounded-lg border border-white/10 bg-[#0d1510] px-3 py-2 text-xs text-white outline-none focus:border-[#b8f52a] disabled:opacity-50"
                              >
                                <option value="">
                                  {busyId === order._id
                                    ? "Updating..."
                                    : "Change status"}
                                </option>

                                {nextStatuses.map((next) => (
                                  <option key={next} value={next}>
                                    {next}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <span className="text-xs text-[#718075]">
                                No further action
                              </span>
                            )}
                          </td>

                          <td className="px-5 py-4 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                setOpen(open === order._id ? null : order._id)
                              }
                              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#1d2b20] px-3 py-2 text-xs font-semibold text-[#dce8dd] transition hover:border-[#b8f52a]/30 hover:text-[#b8f52a]"
                            >
                              {open === order._id ? "Close" : "View"}
                              <ChevronDown
                                size={14}
                                className={`transition ${
                                  open === order._id ? "rotate-180" : ""
                                }`}
                              />
                            </button>
                          </td>
                        </tr>

                        {open === order._id && (
                          <tr className="border-t border-white/[0.06] bg-[#0d1510]/70">
                            <td colSpan={7} className="p-5">
                              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                                <div>
                                  <h3 className="mb-3 text-sm font-semibold text-white">
                                    Order items
                                  </h3>

                                  <div className="space-y-2">
                                    {(order.items || []).map((item, index) => (
                                      <div
                                        key={item._id || index}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#17231a] px-4 py-3"
                                      >
                                        <div>
                                          <p className="text-sm font-medium text-white">
                                            {item.name ||
                                              item.pizza?.name ||
                                              "Pizza"}
                                          </p>

                                          <p className="mt-1 text-xs text-[#a3afa5]">
                                            Quantity: {item.quantity}
                                          </p>
                                        </div>

                                        <p className="text-sm font-semibold text-[#b8f52a]">
                                          {money(
                                            (item.price || 0) *
                                              (item.quantity || 1),
                                          )}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                <div>
                                  <h3 className="mb-3 text-sm font-semibold text-white">
                                    Delivery information
                                  </h3>

                                  <div className="space-y-3 rounded-xl border border-white/[0.06] bg-[#17231a] p-4 text-sm">
                                    <div>
                                      <p className="text-xs text-[#718075]">
                                        Customer
                                      </p>
                                      <p className="mt-1 text-[#dce8dd]">
                                        {customer.name || "N/A"}
                                      </p>
                                    </div>

                                    <div>
                                      <p className="text-xs text-[#718075]">
                                        Email
                                      </p>
                                      <p className="mt-1 break-all text-[#dce8dd]">
                                        {customer.email || "N/A"}
                                      </p>
                                    </div>

                                    <div>
                                      <p className="text-xs text-[#718075]">
                                        Phone
                                      </p>
                                      <p className="mt-1 text-[#dce8dd]">
                                        {order.phone ||
                                          order.deliveryAddress?.phone ||
                                          "N/A"}
                                      </p>
                                    </div>

                                    <div>
                                      <p className="text-xs text-[#718075]">
                                        Address
                                      </p>
                                      <p className="mt-1 text-[#dce8dd]">
                                        {typeof order.deliveryAddress ===
                                        "string"
                                          ? order.deliveryAddress
                                          : order.deliveryAddress?.address ||
                                            order.address ||
                                            "N/A"}
                                      </p>
                                    </div>

                                    <div className="border-t border-white/10 pt-3">
                                      <div className="flex justify-between gap-3">
                                        <span className="text-[#a3afa5]">
                                          Payment
                                        </span>
                                        <span className="text-white">
                                          {order.paymentMethod || "N/A"}
                                        </span>
                                      </div>

                                      <div className="mt-2 flex justify-between gap-3">
                                        <span className="text-[#a3afa5]">
                                          Payment status
                                        </span>
                                        <span className="text-white">
                                          {order.paymentStatus || "N/A"}
                                        </span>
                                      </div>

                                      <div className="mt-3 flex justify-between gap-3 border-t border-white/10 pt-3">
                                        <span className="font-semibold text-white">
                                          Order total
                                        </span>
                                        <span className="font-bold text-[#b8f52a]">
                                          {money(order.total)}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            page={meta.page}
            pages={meta.pages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
