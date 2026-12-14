import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import toast from "react-hot-toast"
import { ArrowLeft, Minus, Plus, ShoppingCart } from "lucide-react"

import api from "../utils/api"
import { PizzaImage } from "../components/PizzaCard"
import Spinner from "../components/Spinner"
import EmptyState from "../components/EmptyState"
import { useCart } from "../context/CartContext"
import { errMsg, money } from "../utils/format"

export default function PizzaDetails() {
  const { id } = useParams()
  const { add } = useCart()
  const navigate = useNavigate()

  const [pizza, setPizza] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [qty, setQty] = useState(1)

  useEffect(() => {
    let active = true

    const fetchPizza = async () => {
      setLoading(true)
      setError("")
      setPizza(null)
      setQty(1)

      try {
        const { data } = await api.get(`/pizzas/${id}`)
        const result = data?.data?.pizza || data?.data

        if (!result || typeof result !== "object" || !result._id) {
          throw new Error("Pizza not found.")
        }

        if (active) setPizza(result)
      } catch (err) {
        if (active) {
          setError(
            err.message === "Pizza not found." ? err.message : errMsg(err),
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    if (id) {
      fetchPizza()
    } else {
      setError("Invalid pizza ID.")
      setLoading(false)
    }

    return () => {
      active = false
    }
  }, [id])

  if (loading) return <Spinner full />

  if (error || !pizza) {
    return (
      <div className="bg-[#0d1510] py-10">
        <EmptyState
          title="Pizza not found"
          text={error || "This pizza may have been removed."}
          actionTo="/menu"
          actionLabel="Back to menu"
        />
      </div>
    )
  }

  const stock = Math.max(0, Number(pizza.stock) || 0)
  const available = pizza.isAvailable === true
  const inStock = available && stock > 0

  const stockText = !available
    ? "Currently unavailable"
    : stock === 0
      ? "Out of stock"
      : stock <= 5
        ? `Only ${stock} left`
        : "In stock"

  const handleAddToCart = () => {
    add(pizza, qty)
    toast.success("Added to cart")
  }

  const handleBuyNow = () => {
    add(pizza, qty)
    navigate("/cart")
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 bg-[#0d1510] text-[#f5f5f4]">
      <Link
        to="/menu"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#a3afa5] transition hover:text-[#b8f52a]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to menu
      </Link>

      <div className="relative isolate overflow-hidden rounded-[26px] border border-white/[0.08] bg-[#17231a] shadow-2xl shadow-black/30">
        <PizzaImage
          src={pizza.image}
          alt={pizza.name || "Pizza"}
          className="h-80 w-full object-cover md:h-[450px]"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1510] via-[#0d1510]/40 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
          {pizza.category?.name && (
            <span className="inline-flex rounded-full border border-[#b8f52a]/25 bg-[#b8f52a]/10 px-3 py-1 text-xs font-bold text-[#b8f52a] backdrop-blur-md">
              {pizza.category.name}
            </span>
          )}

          <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
            {pizza.name}
          </h1>
        </div>
      </div>

      <div className="space-y-5 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#1d2b20] to-[#17231a] p-5 shadow-xl shadow-black/20 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-3xl font-extrabold text-[#b8f52a]">
            {money(pizza.price)}
          </p>

          <span
            className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
              inStock
                ? "border-[#b8f52a]/20 bg-[#b8f52a]/10 text-[#b8f52a]"
                : "border-red-500/20 bg-red-500/10 text-red-400"
            }`}
          >
            {stockText}
          </span>
        </div>

        <div className="border-t border-white/[0.08]" />

        <div>
          <h2 className="mb-2 text-sm font-bold text-white">
            About this pizza
          </h2>
          <p className="text-sm leading-7 text-[#a3afa5]">
            {pizza.description || "No description yet."}
          </p>
        </div>

        {inStock && (
          <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-5">
            <div className="flex items-center rounded-xl border border-white/10 bg-[#0d1510] p-1">
              <button
                type="button"
                className="grid h-9 w-9 place-items-center rounded-lg text-[#a3afa5] transition hover:bg-[#b8f52a]/10 hover:text-[#b8f52a] disabled:opacity-30"
                onClick={() => setQty((current) => Math.max(1, current - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>

              <span className="w-10 text-center font-bold text-white">
                {qty}
              </span>

              <button
                type="button"
                className="grid h-9 w-9 place-items-center rounded-lg text-[#a3afa5] transition hover:bg-[#b8f52a]/10 hover:text-[#b8f52a] disabled:opacity-30"
                onClick={() =>
                  setQty((current) => Math.min(20, stock, current + 1))
                }
                disabled={qty >= Math.min(20, stock)}
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#b8f52a] px-5 text-sm font-bold text-[#0d1510] shadow-lg shadow-[#b8f52a]/10 transition hover:bg-[#9ed91c] sm:flex-none"
              onClick={handleAddToCart}
            >
              <ShoppingCart className="h-4 w-4" />
              Add to cart
            </button>

            <button
              type="button"
              className="min-h-11 flex-1 rounded-xl border border-white/15 px-5 text-sm font-bold text-[#f5f5f4] transition hover:border-[#b8f52a]/40 hover:bg-[#b8f52a]/10 hover:text-[#b8f52a] sm:flex-none"
              onClick={handleBuyNow}
            >
              Buy now
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
