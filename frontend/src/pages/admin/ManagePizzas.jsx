import { useCallback, useEffect, useState } from "react"
import api from "../../utils/api"
import toast from "react-hot-toast"
import { useForm } from "react-hook-form"
import { Pencil, Plus, Trash2, Pizza as PizzaIcon } from "lucide-react"

import Modal from "../../components/Modal"
import Spinner from "../../components/Spinner"
import Pagination from "../../components/Pagination"
import ImageUpload from "../../components/ImageUpload"
import { PizzaImage } from "../../components/PizzaCard"
import { errMsg, money } from "../../utils/format"

const extractArray = (response, keys = []) => {
  if (Array.isArray(response)) return response

  for (const key of keys) {
    const value = response?.[key]
    if (Array.isArray(value)) return value
  }

  if (Array.isArray(response?.data)) return response.data

  return []
}

function PizzaForm({ pizza, categories, onClose, onSaved }) {
  const isEdit = Boolean(pizza)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: pizza?.name || "",
      description: pizza?.description || "",
      image: pizza?.image || "",
      category: pizza?.category?._id || pizza?.category || "",
      price: pizza?.price ?? "",
      stock: 0,
      isAvailable: pizza ? Boolean(pizza.isAvailable) : true,
    },
  })

  const image = watch("image")

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#17231a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#718075] focus:border-[#b8f52a] focus:ring-2 focus:ring-[#b8f52a]/10"

  const labelClass = "mb-2 block text-sm font-semibold text-[#e7eee8]"

  const onSubmit = async (values) => {
    const body = {
      name: values.name.trim(),
      description: values.description?.trim() || "",
      image: values.image,
      category: values.category,
      price: Number(values.price),
      isAvailable: Boolean(values.isAvailable),
    }

    try {
      if (isEdit) {
        await api.put(`/pizzas/${pizza._id}`, body)
        toast.success("Pizza updated successfully")
      } else {
        await api.post("/pizzas", {
          ...body,
          stock: Number(values.stock) || 0,
        })
        toast.success("Pizza created successfully")
      }

      await onSaved()
    } catch (error) {
      toast.error(errMsg(error))
    }
  }

  return (
    <Modal title={isEdit ? "Edit pizza" : "Add pizza"} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className={labelClass}>Pizza name</label>
          <input
            className={inputClass}
            placeholder="Enter pizza name"
            {...register("name", {
              required: "Name is required",
              minLength: {
                value: 2,
                message: "Name must contain at least 2 characters",
              },
            })}
          />
          {errors.name && (
            <p className="mt-1 text-xs font-medium text-red-400">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>Description</label>
          <textarea
            rows={3}
            className={`${inputClass} resize-y`}
            placeholder="Enter pizza description"
            {...register("description")}
          />
        </div>

        <div>
          <label className={labelClass}>Pizza image</label>
          <ImageUpload
            value={image}
            onChange={(url) =>
              setValue("image", url, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />

          <input
            type="hidden"
            {...register("image", {
              required: "Please upload a pizza image",
            })}
          />

          {errors.image && (
            <p className="mt-2 text-xs font-medium text-red-400">
              {errors.image.message}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>Category</label>
          <select
            className={inputClass}
            {...register("category", {
              required: "Choose a category",
            })}
          >
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>

          {errors.category && (
            <p className="mt-1 text-xs font-medium text-red-400">
              {errors.category.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Price (PKR)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              className={inputClass}
              placeholder="0.00"
              {...register("price", {
                required: "Price is required",
                valueAsNumber: true,
                min: {
                  value: 0,
                  message: "Price cannot be negative",
                },
                validate: (value) =>
                  Number.isFinite(value) || "Enter a valid price",
              })}
            />

            {errors.price && (
              <p className="mt-1 text-xs font-medium text-red-400">
                {errors.price.message}
              </p>
            )}
          </div>

          {!isEdit && (
            <div>
              <label className={labelClass}>Starting stock</label>
              <input
                type="number"
                min="0"
                className={inputClass}
                placeholder="0"
                {...register("stock", {
                  valueAsNumber: true,
                  min: {
                    value: 0,
                    message: "Stock cannot be negative",
                  },
                  validate: (value) =>
                    Number.isFinite(value) || "Enter a valid stock quantity",
                })}
              />

              {errors.stock && (
                <p className="mt-1 text-xs font-medium text-red-400">
                  {errors.stock.message}
                </p>
              )}
            </div>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#1d2b20] p-3 text-sm font-semibold text-[#e7eee8]">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#b8f52a]"
            {...register("isAvailable")}
          />
          Available for ordering
        </label>

        <div className="flex justify-end gap-2 border-t border-white/10 pt-5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-xl border border-white/10 bg-[#1d2b20] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#26382a]"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-gradient-to-r from-[#b8f52a] to-[#9ed91c] px-5 py-3 text-sm font-bold text-[#17200f] shadow-lg shadow-[#b8f52a]/10 transition hover:-translate-y-0.5 hover:shadow-[#b8f52a]/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting
              ? "Saving..."
              : isEdit
                ? "Update Pizza"
                : "Create Pizza"}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function ManagePizzas() {
  const [pizzas, setPizzas] = useState([])
  const [categories, setCategories] = useState([])
  const [meta, setMeta] = useState({ page: 1, pages: 1 })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [modal, setModal] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)

    try {
      const { data } = await api.get("/pizzas", {
        params: { page, limit: 10 },
      })

      const payload = data?.data ?? data
      const list = extractArray(payload, ["pizzas", "items", "results"])

      const pagination =
        data?.pagination ||
        data?.meta ||
        payload?.pagination ||
        payload?.meta ||
        {}

      setPizzas(list)
      setMeta({
        page: Number(pagination.page || data?.page || payload?.page || page),
        pages: Math.max(
          1,
          Number(
            pagination.pages ||
              pagination.totalPages ||
              data?.pages ||
              payload?.pages ||
              1,
          ),
        ),
      })
    } catch (error) {
      toast.error(errMsg(error))
      setPizzas([])
      setMeta({ page: 1, pages: 1 })
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    load()
  }, [load])

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true)

    try {
      const { data } = await api.get("/categories")
      const payload = data?.data ?? data

      setCategories(extractArray(payload, ["categories", "items", "results"]))
    } catch (error) {
      toast.error(errMsg(error))
      setCategories([])
    } finally {
      setCategoriesLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  const refreshData = async () => {
    setModal(null)
    await Promise.all([load(), loadCategories()])
  }

  const remove = async (pizza) => {
    if (!window.confirm(`Delete "${pizza.name}"?`)) return

    try {
      await api.delete(`/pizzas/${pizza._id}`)
      toast.success("Pizza deleted successfully")

      if (pizzas.length === 1 && page > 1) {
        setPage((previous) => previous - 1)
      } else {
        await load()
      }
    } catch (error) {
      toast.error(errMsg(error))
    }
  }

  const toggle = async (pizza) => {
    try {
      await api.put(`/pizzas/${pizza._id}`, {
        isAvailable: !pizza.isAvailable,
      })

      toast.success(pizza.isAvailable ? "Pizza unavailable" : "Pizza available")

      await load()
    } catch (error) {
      toast.error(errMsg(error))
    }
  }

  const canAddPizza = !categoriesLoading && categories.length > 0

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-wider text-[#b8f52a]">
            MENU MANAGEMENT
          </p>

          <h1 className="mt-1 text-3xl font-extrabold text-white">
            Manage Pizzas
          </h1>

          <p className="mt-2 text-sm text-[#a3afa5]">
            Create, update and manage your pizza menu.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModal("new")}
          disabled={!canAddPizza}
          title={
            categoriesLoading
              ? "Loading categories..."
              : categories.length === 0
                ? "Create a category first"
                : "Add a new pizza"
          }
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#b8f52a] to-[#9ed91c] px-5 py-3 text-sm font-bold text-[#17200f] shadow-lg shadow-[#b8f52a]/10 transition hover:-translate-y-0.5 hover:shadow-[#b8f52a]/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={17} />
          {categoriesLoading ? "Loading..." : "Add Pizza"}
        </button>
      </div>

      {!categoriesLoading && categories.length === 0 && (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-300">
          Create a category first. You can then add pizzas.
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : pizzas.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-[#17231a] px-5 py-14 text-center shadow-xl">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#b8f52a]/10 text-[#b8f52a]">
            <PizzaIcon size={26} />
          </div>

          <h2 className="mt-4 font-extrabold text-white">No pizzas found</h2>

          <p className="mt-2 text-sm text-[#a3afa5]">
            {categories.length > 0
              ? "Add your first pizza to get started."
              : "Create a category before adding your first pizza."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#17231a] shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] border-collapse text-left text-sm">
              <thead className="bg-[#1d2b20] text-xs uppercase tracking-wider text-[#a3afa5]">
                <tr>
                  <th className="p-4 font-bold">Pizza</th>
                  <th className="p-4 font-bold">Category</th>
                  <th className="p-4 font-bold">Price</th>
                  <th className="p-4 font-bold">Available</th>
                  <th className="p-4 text-right font-bold">Actions</th>
                </tr>
              </thead>

              <tbody>
                {pizzas.map((pizza) => (
                  <tr
                    key={pizza._id}
                    className="border-t border-white/[0.06] transition hover:bg-white/[0.025]"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <PizzaImage
                          src={pizza.image}
                          alt={pizza.name}
                          className="h-12 w-12 rounded-xl object-cover"
                        />

                        <span className="font-bold text-white">
                          {pizza.name}
                        </span>
                      </div>
                    </td>

                    <td className="p-4 text-[#a3afa5]">
                      {pizza.category?.name || "Uncategorized"}
                    </td>

                    <td className="p-4 font-bold text-[#dce8dd]">
                      {money(pizza.price)}
                    </td>

                    <td className="p-4">
                      <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-[#b8f52a]"
                          checked={Boolean(pizza.isAvailable)}
                          onChange={() => toggle(pizza)}
                          aria-label={`Toggle ${pizza.name} availability`}
                        />

                        <span
                          className={
                            pizza.isAvailable
                              ? "text-xs font-semibold text-[#b8f52a]"
                              : "text-xs font-semibold text-[#849187]"
                          }
                        >
                          {pizza.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </label>
                    </td>

                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setModal(pizza)}
                          aria-label={`Edit ${pizza.name}`}
                          className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-[#1d2b20] text-[#cbd5ce] transition hover:border-[#b8f52a]/40 hover:bg-[#b8f52a]/10 hover:text-[#b8f52a]"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => remove(pizza)}
                          aria-label={`Delete ${pizza.name}`}
                          className="grid h-10 w-10 place-items-center rounded-xl border border-red-500/20 bg-[#1d2b20] text-red-400 transition hover:border-red-500/40 hover:bg-red-500/10"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination page={meta.page} pages={meta.pages} onChange={setPage} />

      {modal && (
        <PizzaForm
          pizza={modal === "new" ? null : modal}
          categories={categories}
          onClose={() => setModal(null)}
          onSaved={refreshData}
        />
      )}
    </div>
  )
}
