import { useEffect, useState } from "react"
import { Pizza, Search, RefreshCw, SlidersHorizontal } from "lucide-react"

import api from "../utils/api"
import PizzaCard from "../components/PizzaCard"
import Spinner from "../components/Spinner"
import EmptyState from "../components/EmptyState"
import Pagination from "../components/Pagination"
import { errMsg } from "../utils/format"

const extractArray = (response, keys = []) => {
  let current = response

  for (let i = 0; i < 4; i++) {
    if (Array.isArray(current)) return current

    if (!current || typeof current !== "object") {
      return []
    }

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

export default function Menu() {
  const [categories, setCategories] = useState([])
  const [pizzas, setPizzas] = useState([])

  const [meta, setMeta] = useState({
    page: 1,
    pages: 1,
  })

  const [loading, setLoading] = useState(true)
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [error, setError] = useState("")
  const [categoryError, setCategoryError] = useState("")

  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("")
  const [sort, setSort] = useState("newest")
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [page, setPage] = useState(1)

  const [retryCount, setRetryCount] = useState(0)
  const [categoryRetry, setCategoryRetry] = useState(0)

  useEffect(() => {
    let cancelled = false

    const fetchCategories = async () => {
      setCategoriesLoading(true)
      setCategoryError("")

      try {
        const { data } = await api.get("/categories")

        if (cancelled) return

        const list = extractArray(data, ["categories", "items"])

        setCategories(
          list.filter(
            (item) =>
              item &&
              typeof item === "object" &&
              item._id &&
              typeof item.name === "string",
          ),
        )
      } catch (error) {
        if (cancelled) return

        console.error("Category API error:", error)
        setCategories([])
        setCategoryError(errMsg(error))
      } finally {
        if (!cancelled) setCategoriesLoading(false)
      }
    }

    fetchCategories()

    return () => {
      cancelled = true
    }
  }, [categoryRetry])

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 400)

    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    let cancelled = false

    const fetchPizzas = async () => {
      setLoading(true)
      setError("")

      try {
        const { data } = await api.get("/pizzas", {
          params: {
            search: search || undefined,
            category: category || undefined,
            sort,
            page,
            limit: 12,
            available: onlyAvailable ? true : undefined,
          },
        })

        if (cancelled) return

        const list = extractArray(data, ["pizzas", "items"])

        setPizzas(list)

        setMeta({
          page: Number(data?.page) || page,
          pages: Math.max(1, Number(data?.pages) || 1),
        })
      } catch (error) {
        if (cancelled) return

        console.error("Pizza API error:", error)
        setPizzas([])
        setError(errMsg(error) || "Unable to load pizzas.")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchPizzas()

    return () => {
      cancelled = true
    }
  }, [search, category, sort, page, onlyAvailable, retryCount])

  const handleCategoryChange = (id) => {
    setCategory(id)
    setPage(1)
  }

  const handleSortChange = (value) => {
    setSort(value)
    setPage(1)
  }

  const handleAvailabilityChange = (checked) => {
    setOnlyAvailable(checked)
    setPage(1)
  }

  const categoryList = [{ _id: "", name: "All" }, ...categories]

  return (
    <div className="min-h-screen text-[#f5f5f4]">
      {/* Page heading */}
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-2">
          <span className="h-1.5 w-7 rounded-full bg-[#b8f52a]" />
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b8f52a]">
            Fresh from our kitchen
          </p>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Explore our menu
        </h1>

        <p className="mt-2 text-sm text-[#a3afa5]">
          Find your favorite pizza and order it fresh.
        </p>
      </div>

      {/* Search and filters */}
      <div className="mb-7 rounded-2xl border border-white/10 bg-[#17231a] p-4 shadow-xl sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718075]" />

            <input
              type="text"
              className="w-full rounded-xl border border-white/10 bg-[#0d1510] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-[#718075] focus:border-[#b8f52a]/50 focus:ring-2 focus:ring-[#b8f52a]/10"
              placeholder="Search pizzas..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>

          <select
            className="min-w-44 rounded-xl border border-white/10 bg-[#0d1510] px-4 py-3 text-sm text-[#dce8dd] outline-none transition focus:border-[#b8f52a]/50"
            value={sort}
            onChange={(event) => handleSortChange(event.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="name">Name</option>
          </select>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#0d1510] px-4 py-3 text-sm text-[#c4d0c5] transition hover:border-[#b8f52a]/30">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(event) =>
                handleAvailabilityChange(event.target.checked)
              }
              className="h-4 w-4 accent-[#b8f52a]"
            />
            Available only
          </label>
        </div>
      </div>

      {/* Categories */}
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-[#b8f52a]" />
          <h2 className="text-sm font-bold text-white">Categories</h2>
        </div>

        {categoriesLoading ? (
          <p className="text-sm text-[#a3afa5]">Loading categories...</p>
        ) : (
          <>
            {categoryError && (
              <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                <span>{categoryError}</span>

                <button
                  type="button"
                  onClick={() => setCategoryRetry((previous) => previous + 1)}
                  className="flex shrink-0 items-center gap-1 font-semibold transition hover:text-white"
                >
                  <RefreshCw size={14} />
                  Retry
                </button>
              </div>
            )}

            <div className="flex gap-2 overflow-x-auto pb-2">
              {categoryList.map((item) => (
                <button
                  type="button"
                  key={item._id || "all"}
                  onClick={() => handleCategoryChange(item._id)}
                  className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                    category === item._id
                      ? "border-[#b8f52a] bg-[#b8f52a] text-[#17200f] shadow-lg shadow-[#b8f52a]/10"
                      : "border-white/10 bg-[#17231a] text-[#a3afa5] hover:border-[#b8f52a]/40 hover:text-[#b8f52a]"
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Pizza results */}
      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="rounded-2xl border border-white/10 bg-[#17231a] py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10">
            <RefreshCw size={24} className="text-red-400" />
          </div>

          <p className="mb-5 text-sm text-red-400">{error}</p>

          <button
            type="button"
            onClick={() => setRetryCount((previous) => previous + 1)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#b8f52a] px-5 py-3 text-sm font-bold text-[#17200f] transition hover:bg-[#9ed91c]"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      ) : pizzas.length === 0 ? (
        <EmptyState
          icon={Pizza}
          title="No pizzas found"
          text="Try a different search or category."
        />
      ) : (
        <>
          <div className="mb-5 flex items-center justify-between">
            <p className="text-sm text-[#a3afa5]">
              Showing{" "}
              <span className="font-bold text-[#b8f52a]">{pizzas.length}</span>{" "}
              pizzas
            </p>

            <span className="rounded-lg border border-white/10 bg-[#17231a] px-3 py-1.5 text-xs text-[#a3afa5]">
              Page {meta.page} of {meta.pages}
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pizzas.map((pizza) => (
              <PizzaCard key={pizza._id} pizza={pizza} />
            ))}
          </div>

          {meta.pages > 1 && (
            <div className="mt-8">
              <Pagination
                page={meta.page}
                pages={meta.pages}
                onChange={setPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}
