import { useCallback, useEffect, useState } from "react"
import toast from "react-hot-toast"
import { Package, RefreshCw, Save, AlertTriangle } from "lucide-react"

import api from "../../utils/api"
import Spinner from "../../components/Spinner"
import { errMsg } from "../../utils/format"

function InventoryRow({ item, onSaved }) {
  const [stock, setStock] = useState(item.stock ?? 0)
  const [limit, setLimit] = useState(item.lowStockLimit ?? 5)
  const [saving, setSaving] = useState(false)

  const changed =
    Number(stock) !== Number(item.stock ?? 0) ||
    Number(limit) !== Number(item.lowStockLimit ?? 5)

  const low = Number(stock) <= Number(limit)

  const handleSave = async () => {
    const stockValue = Number(stock)
    const limitValue = Number(limit)

    if (
      stock === "" ||
      limit === "" ||
      !Number.isFinite(stockValue) ||
      !Number.isFinite(limitValue) ||
      stockValue < 0 ||
      limitValue < 0
    ) {
      toast.error("Enter valid non-negative stock values.")
      return
    }

    try {
      setSaving(true)

      await api.put(`/inventory/${item.pizza._id}`, {
        stock: stockValue,
        lowStockLimit: limitValue,
      })

      toast.success("Inventory updated successfully.")
      onSaved()
    } catch (error) {
      toast.error(errMsg(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <tr className="border-t border-white/[0.06] transition hover:bg-white/[0.025]">
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#b8f52a]/10">
            <Package size={19} className="text-[#b8f52a]" />
          </div>

          <div>
            <p className="font-semibold text-white">{item.pizza.name}</p>

            <p className="mt-1 text-xs text-[#718075]">Inventory item</p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
            low
              ? "border-red-500/20 bg-red-500/10 text-red-400"
              : "border-[#b8f52a]/20 bg-[#b8f52a]/10 text-[#b8f52a]"
          }`}
        >
          {low && <AlertTriangle size={13} />}
          {low ? "Low stock" : "In stock"}
        </span>
      </td>

      <td className="px-5 py-4">
        <input
          type="number"
          min="0"
          value={stock}
          onChange={(event) => setStock(event.target.value)}
          className="w-24 rounded-xl border border-white/10 bg-[#0d1510] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#b8f52a] focus:ring-2 focus:ring-[#b8f52a]/10"
        />
      </td>

      <td className="px-5 py-4">
        <input
          type="number"
          min="0"
          value={limit}
          onChange={(event) => setLimit(event.target.value)}
          className="w-24 rounded-xl border border-white/10 bg-[#0d1510] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#b8f52a] focus:ring-2 focus:ring-[#b8f52a]/10"
        />
      </td>

      <td className="px-5 py-4 text-right">
        <button
          type="button"
          onClick={handleSave}
          disabled={!changed || saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#b8f52a] px-4 py-2.5 text-xs font-bold text-[#17200f] transition hover:bg-[#9ed91c] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Save size={14} />
          {saving ? "Saving..." : "Save"}
        </button>
      </td>
    </tr>
  )
}

export default function Inventory() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      setLoading(true)

      const { data } = await api.get("/inventory")

      const rows = data?.data?.inventory || data?.data || []
      setItems(Array.isArray(rows) ? rows : [])
    } catch (error) {
      toast.error(errMsg(error))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (loading) {
    return <Spinner full />
  }

  const validItems = items.filter((item) => item?.pizza)

  const lowStockCount = validItems.filter(
    (item) => Number(item.stock ?? 0) <= Number(item.lowStockLimit ?? 5),
  ).length

  return (
    <div className="space-y-7 text-white">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b8f52a]">
            Store management
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Inventory
          </h1>

          <p className="mt-2 text-sm text-[#a3afa5]">
            Manage pizza stock and low stock limits.
          </p>
        </div>

        <button
          type="button"
          onClick={load}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#17231a] px-4 py-3 text-sm font-semibold text-[#dce8dd] transition hover:border-[#b8f52a]/30 hover:text-[#b8f52a]"
        >
          <RefreshCw size={16} />
          Refresh inventory
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#17231a] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#a3afa5]">Total products</p>
            <Package size={20} className="text-[#b8f52a]" />
          </div>

          <p className="mt-3 text-3xl font-bold text-white">
            {validItems.length}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#17231a] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#a3afa5]">Low stock products</p>
            <AlertTriangle size={20} className="text-amber-400" />
          </div>

          <p className="mt-3 text-3xl font-bold text-white">{lowStockCount}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#17231a] shadow-lg shadow-black/10">
        <div className="border-b border-white/10 px-5 py-4">
          <h2 className="font-semibold text-white">Stock management</h2>
          <p className="mt-1 text-xs text-[#a3afa5]">
            Update available stock and low stock thresholds.
          </p>
        </div>

        {validItems.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Package size={36} className="mx-auto text-[#718075]" />

            <h3 className="mt-4 font-semibold text-white">
              No inventory found
            </h3>

            <p className="mt-2 text-sm text-[#a3afa5]">
              Add pizzas to your store to manage their inventory.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-[#1d2b20] text-xs uppercase tracking-wider text-[#a3afa5]">
                <tr>
                  <th className="px-5 py-4 font-medium">Product</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Stock</th>
                  <th className="px-5 py-4 font-medium">Low stock limit</th>
                  <th className="px-5 py-4 text-right font-medium">Action</th>
                </tr>
              </thead>

              <tbody>
                {validItems.map((item) => (
                  <InventoryRow
                    key={item.pizza._id}
                    item={item}
                    onSaved={load}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
