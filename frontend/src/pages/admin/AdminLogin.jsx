import { Link, Navigate, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import toast from "react-hot-toast"
import { ShieldCheck, Pizza, ArrowLeft, LockKeyhole } from "lucide-react"

import { useAuth } from "../../context/AuthContext"
import { errMsg } from "../../utils/format"
import api from "../../utils/api"

export default function AdminLogin() {
  const { user, setSession, logout } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()

  if (user?.role?.toLowerCase() === "admin") {
    return <Navigate to="/admin" replace />
  }

  const onSubmit = async (values) => {
    try {
      const { data } = await api.post("/auth/login", {
        email: values.email.trim().toLowerCase(),
        password: values.password,
      })

      const loggedInUser = data?.data?.user
      const token = data?.data?.token

      if (!loggedInUser || !token) {
        throw new Error("Invalid login response. Please try again.")
      }

      if (loggedInUser.role?.toLowerCase() !== "admin") {
        await logout()
        toast.error("You do not have admin access.")
        return
      }

      setSession(token, loggedInUser)
      toast.success("Welcome back, Admin!")
      navigate("/admin", { replace: true })
    } catch (error) {
      toast.error(errMsg(error))
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0d1510] px-4 py-10 text-white">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#b8f52a]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-[#b8f52a]/10 blur-[120px]" />

      <div className="relative w-full max-w-md">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#a3afa5] transition hover:text-[#b8f52a]"
        >
          <ArrowLeft size={16} />
          Back to store
        </Link>

        {user && (
          <div className="mb-5 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#17231a] p-4">
            <div>
              <p className="text-sm font-semibold text-white">
                Already signed in
              </p>
              <p className="mt-1 text-xs text-[#a3afa5]">
                Sign out before accessing the admin panel.
              </p>
            </div>

            <button
              type="button"
              onClick={logout}
              className="shrink-0 rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-[#a3afa5] transition hover:border-[#b8f52a]/40 hover:text-[#b8f52a]"
            >
              Sign out
            </button>
          </div>
        )}

        <section className="rounded-3xl border border-white/10 bg-[#17231a]/95 p-7 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-9">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#b8f52a] text-[#17200f] shadow-lg shadow-[#b8f52a]/10">
              <Pizza size={32} strokeWidth={2.2} />
            </div>

            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#b8f52a]/20 bg-[#b8f52a]/10 px-3 py-1 text-xs font-semibold text-[#b8f52a]">
              <ShieldCheck size={14} />
              Secure administrator access
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">
              Admin Login
            </h1>

            <p className="mt-2 text-sm text-[#a3afa5]">
              Sign in to manage your PizzaGo store.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#dce8dd]">
                Email address
              </label>

              <input
                type="email"
                autoComplete="username"
                placeholder="admin@example.com"
                className="w-full rounded-xl border border-white/10 bg-[#0d1510] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#718075] focus:border-[#b8f52a] focus:ring-2 focus:ring-[#b8f52a]/10"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^\S+@\S+\.\S+$/,
                    message: "Enter a valid email address",
                  },
                })}
              />

              {errors.email && (
                <p className="mt-2 text-xs text-red-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#dce8dd]">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#718075]"
                />

                <input
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-white/10 bg-[#0d1510] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-[#718075] focus:border-[#b8f52a] focus:ring-2 focus:ring-[#b8f52a]/10"
                  {...register("password", {
                    required: "Password is required",
                  })}
                />
              </div>

              {errors.password && (
                <p className="mt-2 text-xs text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#b8f52a] px-5 py-3.5 text-sm font-bold text-[#17200f] shadow-lg shadow-[#b8f52a]/10 transition hover:bg-[#9ed91c] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Signing in..." : "Sign in to dashboard"}
            </button>
          </form>

          <div className="mt-7 border-t border-white/10 pt-6 text-center">
            <p className="text-xs text-[#718075]">
              Authorized administrators only.
            </p>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-[#718075]">
          © {new Date().getFullYear()} PizzaGo. All rights reserved.
        </p>
      </div>
    </main>
  )
}
