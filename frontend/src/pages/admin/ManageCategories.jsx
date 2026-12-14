import { useCallback, useEffect, useState } from "react"
import toast from "react-hot-toast"
import {
  Pencil,
  Trash2,
  Tags,
  Plus,
  X,
  Save,
  FolderOpen,
  RefreshCw,
} from "lucide-react"
import { useForm } from "react-hook-form"

import Spinner from "../../components/Spinner"
import { errMsg } from "../../utils/format"
import api from "../../utils/api"

const extractCategories = (response) => {
  if (Array.isArray(response)) return response

  if (Array.isArray(response?.data)) return response.data
  if (Array.isArray(response?.data?.categories)) return response.data.categories
  if (Array.isArray(response?.categories)) return response.categories
  if (Array.isArray(response?.items)) return response.items
  if (Array.isArray(response?.results)) return response.results

  return []
}

export default function ManageCategories() {
  const [cats, setCats] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      description: "",
    },
  })

  const load = useCallback(async () => {
    try {
      setLoading(true)

      const { data } = await api.get("/categories")
      const categories = extractCategories(data)

      setCats(categories)
    } catch (error) {
      toast.error(errMsg(error))
      setCats([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const startEdit = (category) => {
    if (!category?._id) {
      toast.error("Invalid category information")
      return
    }

    setEditingId(category._id)

    reset({
      name: category.name || "",
      description: category.description || "",
    })

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }

  const cancelEdit = () => {
    setEditingId(null)

    reset({
      name: "",
      description: "",
    })
  }

  const onSubmit = async (values) => {
    const body = {
      name: values.name.trim(),
      description: values.description?.trim() || "",
    }

    if (!body.name) {
      toast.error("Category name is required")
      return
    }

    try {
      setSaving(true)

      if (editingId) {
        await api.put(`/categories/${editingId}`, body)
        toast.success("Category updated successfully")
      } else {
        await api.post("/categories", body)
        toast.success("Category created successfully")
      }

      cancelEdit()
      await load()
    } catch (error) {
      toast.error(errMsg(error))
    } finally {
      setSaving(false)
    }
  }

  const remove = async (category) => {
    if (!category?._id) {
      toast.error("Invalid category ID")
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`,
    )

    if (!confirmed) return

    try {
      setDeletingId(category._id)

      await api.delete(`/categories/${category._id}`)

      if (editingId === category._id) {
        cancelEdit()
      }

      toast.success("Category deleted successfully")
      await load()
    } catch (error) {
      toast.error(errMsg(error))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="min-w-0 space-y-7 text-white">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b8f52a]">
            Store management
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Manage Categories
          </h1>

          <p className="mt-2 text-sm text-[#a3afa5]">
            Create and organize your pizza categories.
          </p>
        </div>

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#17231a] px-4 py-3 text-sm font-semibold text-[#dce8dd] transition hover:border-[#b8f52a]/30 hover:text-[#b8f52a] disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#17231a] shadow-lg shadow-black/10">
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b8f52a]/10">
            {editingId ? (
              <Pencil size={19} className="text-[#b8f52a]" />
            ) : (
              <Plus size={20} className="text-[#b8f52a]" />
            )}
          </div>

          <div>
            <h2 className="font-semibold text-white">
              {editingId ? "Edit Category" : "Add New Category"}
            </h2>

            <p className="mt-1 text-xs text-[#a3afa5]">
              {editingId
                ? "Update the category information."
                : "Enter the details for your new category."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 p-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#dce8dd]">
              Category name
            </label>

            <input
              type="text"
              placeholder="e.g. Classic Pizzas"
              disabled={saving}
              className="w-full rounded-xl border border-white/10 bg-[#0d1510] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#718075] focus:border-[#b8f52a] focus:ring-2 focus:ring-[#b8f52a]/10 disabled:opacity-50"
              {...register("name", {
                required: "Category name is required",
                minLength: {
                  value: 2,
                  message: "Name must contain at least 2 characters",
                },
                maxLength: {
                  value: 40,
                  message: "Name cannot exceed 40 characters",
                },
              })}
            />

            {errors.name && (
              <p className="mt-2 text-xs text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#dce8dd]">
              Description
              <span className="ml-2 font-normal text-[#718075]">
                (Optional)
              </span>
            </label>

            <textarea
              rows={3}
              placeholder="Describe this category..."
              disabled={saving}
              className="w-full resize-none rounded-xl border border-white/10 bg-[#0d1510] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#718075] focus:border-[#b8f52a] focus:ring-2 focus:ring-[#b8f52a]/10 disabled:opacity-50"
              {...register("description")}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#b8f52a] px-5 py-3 text-sm font-bold text-[#17200f] transition hover:bg-[#9ed91c] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : editingId ? (
                <Save size={16} />
              ) : (
                <Plus size={17} />
              )}

              {saving
                ? "Saving..."
                : editingId
                  ? "Update Category"
                  : "Create Category"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#1d2b20] px-5 py-3 text-sm font-semibold text-[#dce8dd] transition hover:border-white/20 hover:text-white disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#17231a] shadow-lg shadow-black/10">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="font-semibold text-white">All Categories</h2>

            <p className="mt-1 text-xs text-[#a3afa5]">
              {cats.length} categories available
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b8f52a]/10">
            <Tags size={19} className="text-[#b8f52a]" />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-14">
            <Spinner />
          </div>
        ) : cats.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <FolderOpen size={36} className="mx-auto text-[#718075]" />

            <h3 className="mt-4 font-semibold text-white">No categories yet</h3>

            <p className="mt-2 text-sm text-[#a3afa5]">
              Create your first category using the form above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
            {cats.map((category) => (
              <article
                key={category._id}
                className={`rounded-2xl border p-5 transition ${
                  editingId === category._id
                    ? "border-[#b8f52a]/40 bg-[#b8f52a]/[0.04]"
                    : "border-white/10 bg-[#1d2b20] hover:border-[#b8f52a]/20"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#b8f52a]/10">
                      <Tags size={20} className="text-[#b8f52a]" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-white">
                        {category.name}
                      </h3>

                      <p className="mt-1 text-xs text-[#718075]">
                        Category ID: {String(category._id || "Missing")}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-lg border border-[#b8f52a]/20 bg-[#b8f52a]/10 px-2.5 py-1 text-[10px] font-semibold text-[#b8f52a]">
                    Active
                  </span>
                </div>

                <p className="mt-4 min-h-10 break-words text-sm leading-6 text-[#a3afa5]">
                  {category.description || "No description provided."}
                </p>

                <div className="mt-5 flex gap-2 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => startEdit(category)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#17231a] px-3 py-2.5 text-xs font-semibold text-[#dce8dd] transition hover:border-[#b8f52a]/30 hover:text-[#b8f52a]"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => remove(category)}
                    disabled={deletingId === category._id}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-3 py-2.5 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === category._id ? (
                      <RefreshCw size={14} className="animate-spin" />
                    ) : (
                      <Trash2 size={14} />
                    )}
                    {deletingId === category._id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
