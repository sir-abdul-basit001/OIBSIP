import { Link } from "react-router-dom"
import { Pizza, Plus, ShoppingBag } from "lucide-react"
import toast from "react-hot-toast"

import { useCart } from "../context/CartContext"
import { money } from "../utils/format"

export function PizzaImage({ src, alt, className = "" }) {
  return src ? (
    <img
      src={src}
      alt={alt || "Pizza"}
      className={`object-cover ${className}`}
      loading="lazy"
    />
  ) : (
    <div
      className={`flex items-center justify-center bg-[#1d2b20] text-[#b8f52a] ${className}`}
      role="img"
      aria-label={alt || "Pizza image unavailable"}
    >
      <Pizza className="h-14 w-14" strokeWidth={1.5} />
    </div>
  )
}

export default function PizzaCard({ pizza }) {
  const { add } = useCart()

  if (!pizza) return null

  const handleAdd = () => {
    add(pizza)
    toast.success(`${pizza.name} added to cart`)
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#17231a] shadow-[0_5px_25px_rgba(0,0,0,0.15)] transition-all duration-300 hover:-translate-y-1 hover:border-[#b8f52a]/40 hover:shadow-[0_12px_35px_rgba(0,0,0,0.3)]">
      <Link
        to={`/menu/${pizza._id}`}
        className="relative block overflow-hidden bg-[#1d2b20]"
      >
        <PizzaImage
          src={pizza.image}
          alt={pizza.name}
          className="h-48 w-full transition-transform duration-500 group-hover:scale-105 sm:h-56"
        />

        {!pizza.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-[2px]">
            <span className="rounded-full border border-white/20 bg-[#17231a]/95 px-4 py-2 text-xs font-bold text-white shadow-lg">
              Currently unavailable
            </span>
          </div>
        )}

        {pizza.isAvailable && (
          <span className="absolute left-3 top-3 rounded-full border border-[#b8f52a]/20 bg-[#17231a]/90 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#b8f52a] shadow-sm backdrop-blur-md">
            Freshly prepared
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border border-[#b8f52a]/15 bg-[#b8f52a]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#b8f52a]">
            {pizza.category?.name || "Pizza"}
          </span>

          {pizza.isAvailable && (
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-green-400">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
              Available
            </span>
          )}
        </div>

        <Link
          to={`/menu/${pizza._id}`}
          className="mt-3 text-lg font-extrabold text-[#f5f5f4] transition-colors hover:text-[#b8f52a]"
        >
          {pizza.name}
        </Link>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-[#a3afa5]">
          {pizza.description || "Freshly prepared with delicious ingredients."}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#78867b]">
              Price
            </span>

            <span className="mt-1 block text-xl font-extrabold text-[#f5f5f4]">
              {money(pizza.price)}
            </span>
          </div>

          {pizza.isAvailable ? (
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex items-center gap-2 rounded-full bg-[#b8f52a] px-5 py-3 text-xs font-extrabold text-[#17231a] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#a7e51f] hover:shadow-[0_5px_20px_rgba(184,245,42,0.15)] active:scale-95"
            >
              <Plus size={16} strokeWidth={2.5} />
              Add
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-[#78867b]">
              <ShoppingBag size={14} />
              Unavailable
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
