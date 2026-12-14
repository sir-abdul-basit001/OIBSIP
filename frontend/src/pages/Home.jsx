import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  ClipboardList,
  CreditCard,
  Truck,
  RefreshCw,
  Pizza,
} from "lucide-react"

import api from "../utils/api"
import { useAuth } from "../context/AuthContext"
import PizzaCard, { PizzaImage } from "../components/PizzaCard"
import Spinner from "../components/Spinner"
import { APP_NAME, errMsg, money } from "../utils/format"

const steps = [
  {
    icon: ClipboardList,
    title: "Choose",
    text: "Pick pizzas from the menu and add them to your cart.",
  },
  {
    icon: CreditCard,
    title: "Pay",
    text: "Pay online or choose cash on delivery.",
  },
  {
    icon: Truck,
    title: "Track",
    text: "Follow your order status until it arrives.",
  },
]

const extractArray = (response, keys = []) => {
  let current = response

  for (let i = 0; i < 4; i++) {
    if (Array.isArray(current)) return current

    if (!current || typeof current !== "object") return []

    const matchingKey = keys.find((key) => Array.isArray(current[key]))

    if (matchingKey) return current[matchingKey]

    if (current.data !== undefined) {
      current = current.data
      continue
    }

    return []
  }

  return Array.isArray(current) ? current : []
}

export default function Home() {
  const { user } = useAuth()

  const [pizzas, setPizzas] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const fetchPizzas = useCallback(async () => {
    try {
      setLoading(true)
      setError("")

      const response = await api.get("/pizzas", {
        params: {
          limit: 4,
          available: true,
        },
      })

      const pizzaData = extractArray(response.data, ["pizzas", "items"])
      setPizzas(pizzaData)
    } catch (error) {
      console.error("Home pizza API error:", error)
      setError(errMsg(error))
      setPizzas([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPizzas()
  }, [fetchPizzas])

  useEffect(() => {
    let cancelled = false

    const fetchCategories = async () => {
      if (!user) {
        setCategories([])
        return
      }

      try {
        const response = await api.get("/categories")

        if (cancelled) return

        const categoryData = extractArray(response.data, [
          "categories",
          "items",
        ])

        setCategories(
          categoryData.filter(
            (item) => item && item._id && typeof item.name === "string",
          ),
        )
      } catch (error) {
        if (!cancelled) {
          console.error("Home category API error:", error)
          setCategories([])
        }
      }
    }

    fetchCategories()

    return () => {
      cancelled = true
    }
  }, [user])

  const featured = pizzas[0]
  const list = user ? pizzas.slice(1) : pizzas
  const firstName = user?.name?.split(" ")[0] || ""

  return (
    <div className="min-h-screen space-y-12 bg-[#0d1510] p-4 text-[#f5f5f4] sm:p-6 lg:p-8">
      {user ? (
        <section className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#a3afa5]">
                Welcome back, {firstName}
              </p>

              <h1 className="mt-1 max-w-2xl text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                Let's find your new favorite{" "}
                <span className="text-[#b8f52a]">pizza.</span>
              </h1>
            </div>

            <Link
              to="/profile"
              className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#b8f52a]/20 bg-[#b8f52a]/10 text-lg font-extrabold text-[#b8f52a] transition hover:bg-[#b8f52a]/20"
              aria-label="My profile"
            >
              {firstName.charAt(0).toUpperCase()}
            </Link>
          </div>

          {categories.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {categories.map((category) => (
                <Link
                  key={category._id}
                  to={`/menu?category=${category._id}`}
                  className="shrink-0 rounded-full border border-white/10 bg-[#17231a] px-4 py-2 text-sm font-semibold text-[#a3afa5] transition hover:border-[#b8f52a]/40 hover:bg-[#b8f52a]/10 hover:text-[#b8f52a]"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          )}

          {featured && (
            <Link
              to={`/menu/${featured._id}`}
              className="group relative block overflow-hidden rounded-[26px] border border-white/10 bg-[#17231a] shadow-2xl shadow-black/20"
            >
              <PizzaImage
                src={featured.image}
                alt={featured.name}
                className="h-72 w-full object-cover transition duration-700 group-hover:scale-105 sm:h-[420px]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#0d1510] via-black/55 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
                {featured.category?.name && (
                  <span className="inline-flex rounded-full border border-[#b8f52a]/30 bg-[#b8f52a]/10 px-3 py-1 text-xs font-bold text-[#b8f52a] backdrop-blur-md">
                    {featured.category.name}
                  </span>
                )}

                <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-4xl">
                  {featured.name}
                </h2>

                {featured.description && (
                  <p className="mt-2 max-w-xl line-clamp-2 text-sm text-[#d0d8d0]">
                    {featured.description}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-2xl font-extrabold text-[#b8f52a]">
                    {money(featured.price)}
                  </span>

                  <span className="rounded-xl bg-[#b8f52a] px-5 py-3 text-sm font-bold !text-[#0d1510] shadow-lg shadow-[#b8f52a]/10 transition group-hover:bg-[#9ed91c]">
                    Order now
                  </span>
                </div>
              </div>
            </Link>
          )}
        </section>
      ) : (
        <section className="relative isolate overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[#1d2b20] via-[#17231a] to-[#0d1510] px-6 py-10 shadow-2xl shadow-black/20 sm:px-10 sm:py-14 lg:grid lg:grid-cols-2 lg:items-center lg:gap-8">
          <div className="pointer-events-none absolute -left-24 -top-24 -z-10 h-72 w-72 rounded-full bg-[#b8f52a]/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-0 -z-10 h-72 w-72 rounded-full bg-[#b8f52a]/10 blur-3xl" />

          <div className="relative z-10">
            <span className="inline-flex rounded-full border border-[#b8f52a]/25 bg-[#b8f52a]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b8f52a]">
              Freshly made, always delicious
            </span>

            <h1 className="mt-6 text-5xl font-black leading-[1.05] tracking-tight text-white sm:text-6xl">
              Hot pizza.
              <br />
              <span className="text-[#b8f52a]">Delivered</span>
              <br />
              fast.
            </h1>

            <p className="mt-5 max-w-md text-sm leading-7 text-[#a3afa5] sm:text-base">
              Order from {APP_NAME} in a few taps. Enjoy freshly prepared pizzas
              and track every step of your delivery.
            </p>

            <Link
              to="/menu"
              className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#b8f52a] px-7 text-sm font-bold !text-[#0d1510] shadow-lg shadow-[#b8f52a]/15 transition hover:-translate-y-0.5 hover:bg-[#9ed91c] hover:!text-[#0d1510]"
            >
              Explore menu
            </Link>
          </div>

          {featured && (
            <div className="relative mx-auto mt-10 w-full max-w-md lg:mt-0">
              <div className="absolute inset-8 rounded-full bg-[#b8f52a]/15 blur-3xl" />

              <PizzaImage
                src={featured.image}
                alt={featured.name}
                className="relative z-10 aspect-square w-full rounded-full border-8 border-white/[0.06] object-cover shadow-2xl shadow-black/50"
              />

              <div className="absolute -bottom-3 -left-2 z-20 rounded-2xl border border-white/10 bg-[#17231a]/95 px-5 py-3 shadow-xl backdrop-blur-xl sm:-left-8">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#a3afa5]">
                  Featured pizza
                </p>

                <p className="mt-1 font-extrabold text-white">
                  {featured.name}
                </p>

                <p className="mt-1 text-sm font-bold text-[#b8f52a]">
                  {money(featured.price)}
                </p>
              </div>

              <div className="absolute -right-2 top-5 z-20 rounded-xl border border-white/10 bg-[#17231a]/90 px-4 py-3 text-center shadow-xl backdrop-blur-xl sm:-right-5">
                <p className="text-xs font-bold text-[#b8f52a]">Fresh</p>
                <p className="text-[10px] text-[#a3afa5]">Every order</p>
              </div>
            </div>
          )}
        </section>
      )}

      <section>
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-[#b8f52a]">
              Made fresh for you
            </p>

            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
              Available now
            </h2>
          </div>

          <Link
            to="/menu"
            className="shrink-0 text-sm font-bold text-[#b8f52a] transition hover:text-[#d4ff75]"
          >
            View full menu
          </Link>
        </div>

        {loading ? (
          <Spinner />
        ) : error ? (
          <div className="rounded-2xl border border-white/10 bg-[#17231a] p-8 text-center">
            <p className="text-sm text-red-400">{error}</p>

            <button
              type="button"
              onClick={fetchPizzas}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#b8f52a] px-5 py-3 text-sm font-bold !text-[#0d1510] transition hover:bg-[#9ed91c] hover:!text-[#0d1510]"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        ) : pizzas.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#17231a] p-8 text-center">
            <Pizza className="mx-auto mb-3 h-8 w-8 text-[#b8f52a]" />

            <p className="font-semibold text-[#dce8dd]">
              No pizzas available right now.
            </p>

            <p className="mt-1 text-sm text-[#a3afa5]">
              Please check back soon.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((pizza) => (
              <PizzaCard key={pizza._id} pizza={pizza} />
            ))}
          </div>
        )}
      </section>

      {!user && (
        <section className="rounded-[26px] border border-white/10 bg-gradient-to-br from-[#1d2b20] to-[#17231a] p-6 shadow-xl shadow-black/10 sm:p-8">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b8f52a]">
              Simple ordering
            </p>

            <h2 className="mt-2 text-2xl font-extrabold text-white">
              Your pizza in three steps
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon

              return (
                <div key={step.title} className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#b8f52a]/20 bg-[#b8f52a]/10 text-[#b8f52a]">
                    <Icon className="h-5 w-5" />
                  </span>

                  <div>
                    <h3 className="font-bold text-white">
                      <span className="mr-1 text-[#b8f52a]">0{index + 1}.</span>
                      {step.title}
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-[#a3afa5]">
                      {step.text}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
