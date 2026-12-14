import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import { UserRound, Mail, Phone, MapPin, Save } from "lucide-react"

import api from "../utils/api"
import Spinner from "../components/Spinner"
import { useAuth } from "../context/AuthContext"
import { errMsg } from "../utils/format"

export default function Profile() {
  const { user, setSession, token } = useAuth()

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true

    const fetchProfile = async () => {
      try {
        const { data } = await api.get("/auth/me")
        const profile = data?.data?.user || data?.data

        if (!profile) {
          throw new Error("Unable to load your profile.")
        }

        if (active) {
          setForm({
            name: profile.name || "",
            email: profile.email || "",
            phone: profile.phone || "",
            address: profile.address || "",
          })
        }
      } catch (err) {
        if (active) setError(errMsg(err))
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchProfile()

    return () => {
      active = false
    }
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!form.name.trim()) {
      toast.error("Please enter your name.")
      return
    }

    setSaving(true)

    try {
      const { data } = await api.put("/auth/me", {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      })

      const updatedUser = data?.data?.user || data?.data

      if (updatedUser && token) {
        setSession(token, updatedUser)
      }

      toast.success(data?.message || "Profile updated successfully.")
    } catch (err) {
      toast.error(errMsg(err))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner full />

  if (error) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-white/[0.08] bg-[#17231a] p-7 text-center">
        <p className="text-sm text-red-400">{error}</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 bg-[#0d1510] text-[#f5f5f4]">
      <div>
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-[#b8f52a]">
          Account settings
        </p>

        <h1 className="text-3xl font-extrabold text-white">My profile</h1>

        <p className="mt-2 text-sm text-[#a3afa5]">
          Manage your personal information and delivery details.
        </p>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#1d2b20] to-[#17231a] p-5 shadow-xl shadow-black/20 sm:p-7">
        <div className="mb-7 flex items-center gap-4 border-b border-white/[0.08] pb-6">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-[#b8f52a]/20 bg-[#b8f52a]/10 text-[#b8f52a]">
            <UserRound className="h-8 w-8" />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-white">
              {form.name || user?.name || "Your account"}
            </h2>

            <p className="truncate text-sm text-[#a3afa5]">{form.email}</p>

            <span className="mt-2 inline-flex rounded-full border border-[#b8f52a]/20 bg-[#b8f52a]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#b8f52a]">
              Customer account
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#d1d5d2]">
              Full name
            </label>

            <div className="relative">
              <UserRound className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-[#b8f52a]" />

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-[#0d1510] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-[#718075] focus:border-[#b8f52a]/50 focus:ring-2 focus:ring-[#b8f52a]/10"
                placeholder="Enter your full name"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#d1d5d2]">
              Email address
            </label>

            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-[#718075]" />

              <input
                type="email"
                value={form.email}
                className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-black/20 py-3 pl-11 pr-4 text-sm text-[#a3afa5] opacity-70 outline-none"
                readOnly
              />
            </div>

            <p className="mt-2 text-xs text-[#718075]">
              Email address cannot be changed here.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#d1d5d2]">
              Phone number
            </label>

            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-[#b8f52a]" />

              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-[#0d1510] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-[#718075] focus:border-[#b8f52a]/50 focus:ring-2 focus:ring-[#b8f52a]/10"
                placeholder="Enter your phone number"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#d1d5d2]">
              Delivery address
            </label>

            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-[#b8f52a]" />

              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                rows={3}
                className="w-full resize-y rounded-xl border border-white/10 bg-[#0d1510] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-[#718075] focus:border-[#b8f52a]/50 focus:ring-2 focus:ring-[#b8f52a]/10"
                placeholder="Enter your delivery address"
              />
            </div>
          </div>

          <div className="border-t border-white/[0.08] pt-5">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#b8f52a] px-6 text-sm font-bold text-[#0d1510] shadow-lg shadow-[#b8f52a]/10 transition hover:bg-[#9ed91c] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
