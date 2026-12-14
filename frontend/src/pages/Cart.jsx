import { useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import { Minus, Plus, ShoppingCart, Trash2, ArrowRight } from "lucide-react"

import { PizzaImage } from "../components/PizzaCard"
import EmptyState from "../components/EmptyState"
import { useCart } from "../context/CartContext"
import { useAuth } from "../context/AuthContext"
import { money } from "../utils/format"

export default function Cart() {
  const { items, setQty, remove, subtotal, deliveryFee, issues, refresh } =
    useCart()
  const { user } = useAuth()
  const nav = useNavigate()

  useEffect(() => {
    refresh().then(
      (removed) =>
        removed &&
        toast("Some items were removed because they no longer exist."),
    )
  }, [refresh])

  if (items.length === 0) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center rounded-[28px] border border-white/10 bg-gradient-to-br from-[#1d2b20] via-[#17231a] to-[#0d1510] p-6">
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          text="Add a pizza from the menu to get started."
          actionTo="/menu"
          actionLabel="Browse menu"
        />
      </div>
    )
  }

  const total = subtotal + (deliveryFee || 0)
  const hasIssues = Object.keys(issues).length > 0

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[#1d2b20] via-[#17231a] to-[#0d1510] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#b8f52a]/10 blur-[90px]" />

        <div className="relative">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#b8f52a]">
            <ShoppingCart className="h-4 w-4" />
            Your selection
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Your shopping cart
          </h1>

          <p className="mt-2 max-w-lg text-sm leading-6 text-[#a3afa5]">
            Review your favorite pizzas, adjust quantities, and get ready for
            your next delicious order.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#b8f52a]/20 bg-[#b8f52a]/10 px-4 py-2 text-xs font-semibold text-[#d4ff75]">
            <span className="h-2 w-2 rounded-full bg-[#b8f52a]" />
            {items.length} {items.length === 1 ? "item" : "items"} in your cart
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-bold text-white">Cart items</h2>
            <span className="text-xs font-medium text-[#849187]">
              {items.length} products
            </span>
          </div>

          {items.map((item) => (
            <div
              key={item.pizza}
              className="group flex flex-wrap items-center gap-4 rounded-[24px] border border-white/10 bg-gradient-to-br from-[#1d2b20] to-[#121d16] p-4 shadow-lg shadow-black/10 transition duration-300 hover:border-[#b8f52a]/25 sm:flex-nowrap sm:p-5"
            >
              <PizzaImage
                src={item.image}
                alt={item.name}
                className="h-24 w-24 shrink-0 rounded-2xl object-cover ring-1 ring-white/10"
              />

              <div className="min-w-0 flex-1">
                <Link
                  to={`/menu/${item.pizza}`}
                  className="block truncate text-base font-bold text-white transition hover:text-[#b8f52a]"
                >
                  {item.name}
                </Link>

                <p className="mt-1 text-sm text-[#849187]">
                  {money(item.price)} each
                </p>

                {issues[item.pizza] && (
                  <p className="mt-2 text-xs font-semibold text-red-400">
                    {issues[item.pizza]}. Remove it or lower the quantity.
                  </p>
                )}

                <p className="mt-2 text-sm font-bold text-[#b8f52a] sm:hidden">
                  {money(item.price * item.quantity)}
                </p>
              </div>

              <div className="flex items-center rounded-xl border border-white/10 bg-black/20 p-1">
                <button
                  type="button"
                  className="grid h-9 w-9 place-items-center rounded-lg text-[#a3afa5] transition hover:bg-[#b8f52a]/10 hover:text-[#b8f52a]"
                  onClick={() => setQty(item.pizza, item.quantity - 1)}
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>

                <span className="w-9 text-center text-sm font-bold text-white">
                  {item.quantity}
                </span>

                <button
                  type="button"
                  className="grid h-9 w-9 place-items-center rounded-lg text-[#a3afa5] transition hover:bg-[#b8f52a]/10 hover:text-[#b8f52a]"
                  onClick={() => setQty(item.pizza, item.quantity + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <p className="hidden w-24 text-right font-bold text-white sm:block">
                {money(item.price * item.quantity)}
              </p>

              <button
                type="button"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 text-[#849187] transition hover:border-red-500/20 hover:bg-red-500/10 hover:text-red-400"
                onClick={() => remove(item.pizza)}
                aria-label="Remove item"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <Link
            to="/menu"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-[#a3afa5] transition hover:border-[#b8f52a]/30 hover:text-[#b8f52a]"
          >
            Continue shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        <aside className="h-fit rounded-[26px] border border-white/10 bg-gradient-to-br from-[#1d2b20] via-[#17231a] to-[#111b14] p-5 shadow-xl shadow-black/20 lg:sticky lg:top-6 sm:p-6">
          <div className="mb-6">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#b8f52a]">
              Checkout
            </p>
            <h2 className="text-2xl font-extrabold text-white">
              Order summary
            </h2>
            <p className="mt-1 text-sm text-[#849187]">
              Your order at a glance.
            </p>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex justify-between text-[#a3afa5]">
              <span>Subtotal</span>
              <span className="font-semibold text-white">
                {money(subtotal)}
              </span>
            </div>

            <div className="flex justify-between text-[#a3afa5]">
              <span>Delivery fee</span>
              <span className="font-semibold text-white">
                {deliveryFee === null ? "At checkout" : money(deliveryFee)}
              </span>
            </div>

            <div className="flex justify-between text-[#a3afa5]">
              <span>Items</span>
              <span className="font-semibold text-white">
                {items.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            </div>
          </div>

          <div className="my-6 border-t border-white/10" />

          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold text-[#dce8dd]">Total</span>
            <span className="text-2xl font-extrabold text-[#b8f52a]">
              {money(total)}
            </span>
          </div>

          <p className="mt-3 text-xs leading-5 text-[#849187]">
            The final price is confirmed by the server when you place the order.
          </p>

          {hasIssues && (
            <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs leading-5 text-red-300">
              Please resolve the unavailable items or quantity issues before
              checkout.
            </div>
          )}

          <button
            type="button"
            className="mt-6 flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#b8f52a] px-4 py-3 text-sm font-extrabold text-[#142014] shadow-lg shadow-[#b8f52a]/10 transition hover:bg-[#d4ff75] disabled:cursor-not-allowed disabled:opacity-40"
            disabled={hasIssues}
            onClick={() =>
              nav(user ? "/checkout" : "/login", {
                state: { from: "/checkout" },
              })
            }
          >
            {user ? "Proceed to checkout" : "Log in to checkout"}
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#849187]">
            <ShoppingCart className="h-3.5 w-3.5 text-[#b8f52a]" />
            Secure and easy checkout
          </div>
        </aside>
      </div>
    </div>
  )
}
