import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import {
  ClipboardList,
  DollarSign,
  Pizza,
  Users,
  TrendingUp,
  Package,
  ArrowUpRight,
  AlertTriangle,
} from "lucide-react"

import api from "../../utils/api"
import Spinner from "../../components/Spinner"
import StatusBadge from "../../components/StatusBadge"
import {
  STATUS_FLOW,
  errMsg,
  formatDate,
  money,
  shortId,
} from "../../utils/format"

const statConfig = [
  {
    key: "revenue",
    label: "Paid Revenue",
    icon: DollarSign,
    color: "text-[#b8f52a]",
    background: "bg-[#b8f52a]/10",
    format: money,
  },
  {
    key: "totalOrders",
    label: "Total Orders",
    icon: ClipboardList,
    color: "text-blue-400",
    background: "bg-blue-400/10",
    format: (value) => Number(value || 0).toLocaleString(),
  },
  {
    key: "totalCustomers",
    label: "Customers",
    icon: Users,
    color: "text-purple-400",
    background: "bg-purple-400/10",
    format: (value) => Number(value || 0).toLocaleString(),
  },
  {
    key: "totalPizzas",
    label: "Total Pizzas",
    icon: Pizza,
    color: "text-emerald-400",
    background: "bg-emerald-400/10",
    format: (value) => Number(value || 0).toLocaleString(),
  },
]

function StatCard({ item, value }) {
  const Icon = item.icon

  return (
    <div className="rounded-2xl border border-white/10 bg-[#17231a] p-5 shadow-lg shadow-black/10 transition hover:-translate-y-1 hover:border-[#b8f52a]/20">
      <div className="flex items-center justify-between">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.background}`}
        >
          <Icon size={22} className={item.color} />
        </div>

        <ArrowUpRight size={18} className="text-[#718075]" />
      </div>

      <p className="mt-5 text-sm font-medium text-[#a3afa5]">{item.label}</p>

      <h3 className="mt-2 text-2xl font-bold tracking-tight text-white">
        {item.format(value)}
      </h3>
    </div>
  )
}

function SectionCard({ title, subtitle, children, className = "" }) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-white/10 bg-[#17231a] shadow-lg shadow-black/10 ${className}`}
    >
      <div className="border-b border-white/10 px-5 py-4">
        <h2 className="font-semibold text-white">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-[#a3afa5]">{subtitle}</p>}
      </div>

      {children}
    </section>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true

    const loadDashboard = async () => {
      try {
        setLoading(true)
        setError("")

        const { data } = await api.get("/admin/stats")

        if (active) {
          setStats(data?.data || {})
        }
      } catch (err) {
        if (active) {
          setError(errMsg(err))
          toast.error(errMsg(err))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return <Spinner full />
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6">
        <div className="flex items-center gap-3">
          <AlertTriangle className="text-red-400" size={22} />
          <div>
            <h2 className="font-semibold text-white">
              Unable to load dashboard
            </h2>
            <p className="mt-1 text-sm text-red-300">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  const recentOrders = stats?.recentOrders || []
  const topPizzas = stats?.topPizzas || []
  const lowStock = stats?.lowStock || []
  const ordersByStatus = stats?.ordersByStatus || {}

  return (
    <div className="min-h-full space-y-7 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b8f52a]">
            Overview
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-[#a3afa5]">
            Monitor your PizzaGo store performance.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#b8f52a]/20 bg-[#b8f52a]/10 px-4 py-2.5 text-xs font-semibold text-[#b8f52a]">
          <TrendingUp size={15} />
          Store overview
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statConfig.map((item) => (
          <StatCard key={item.key} item={item} value={stats?.[item.key] ?? 0} />
        ))}
      </div>

      {/* Order Status */}
      <SectionCard
        title="Orders by Status"
        subtitle="Current distribution of your orders"
      >
        <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3 lg:grid-cols-6">
          {[...STATUS_FLOW, "Cancelled"].map((status) => (
            <div
              key={status}
              className="rounded-xl border border-white/10 bg-[#1d2b20] p-4"
            >
              <p className="truncate text-xs font-medium text-[#a3afa5]">
                {status}
              </p>

              <p className="mt-2 text-2xl font-bold text-white">
                {ordersByStatus[status] ?? 0}
              </p>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Recent Orders and Top Pizzas */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SectionCard title="Recent Orders" subtitle="Latest customer orders">
          {recentOrders.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <ClipboardList size={30} className="mx-auto text-[#718075]" />
              <p className="mt-3 text-sm text-[#a3afa5]">
                No recent orders found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left">
                <thead className="bg-[#1d2b20] text-xs uppercase tracking-wider text-[#a3afa5]">
                  <tr>
                    <th className="px-5 py-3 font-medium">Order</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Total</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="border-t border-white/[0.06] transition hover:bg-white/[0.025]"
                    >
                      <td className="px-5 py-4 text-sm font-semibold text-white">
                        #{shortId(order._id)}
                      </td>

                      <td className="px-5 py-4 text-xs text-[#a3afa5]">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-[#b8f52a]">
                        {money(order.total)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Top Selling Pizzas"
          subtitle="Your best performing products"
        >
          {topPizzas.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <Pizza size={30} className="mx-auto text-[#718075]" />
              <p className="mt-3 text-sm text-[#a3afa5]">
                No sales data available.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {topPizzas.map((item, index) => {
                const pizza = item.pizza || item

                return (
                  <div
                    key={pizza._id || index}
                    className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-white/[0.025]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#b8f52a]/10 text-sm font-bold text-[#b8f52a]">
                        {index + 1}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {pizza.name || "Unnamed Pizza"}
                        </p>

                        <p className="mt-1 text-xs text-[#a3afa5]">
                          {item.totalSold ?? item.quantitySold ?? 0} sold
                        </p>
                      </div>
                    </div>

                    <p className="shrink-0 text-sm font-bold text-[#b8f52a]">
                      {money(item.revenue ?? pizza.price ?? 0)}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </SectionCard>
      </div>

      {/* Low Stock */}
      <SectionCard
        title="Low Stock Alerts"
        subtitle="Products that need restocking"
      >
        {lowStock.length === 0 ? (
          <div className="flex items-center gap-3 px-5 py-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b8f52a]/10">
              <Package size={20} className="text-[#b8f52a]" />
            </div>

            <div>
              <p className="text-sm font-semibold text-white">
                Inventory looks good
              </p>
              <p className="mt-1 text-xs text-[#a3afa5]">
                No low stock products found.
              </p>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {lowStock.map((item, index) => {
              const pizza = item.pizza || item

              return (
                <div
                  key={pizza._id || index}
                  className="flex items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10">
                      <Package size={19} className="text-amber-400" />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {pizza.name || "Unnamed Pizza"}
                      </p>
                      <p className="mt-1 text-xs text-[#a3afa5]">
                        Restock required
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-400">
                    {item.stock ?? pizza.stock ?? 0} left
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </SectionCard>
    </div>
  )
}
