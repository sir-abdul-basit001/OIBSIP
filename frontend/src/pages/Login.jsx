import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import toast from "react-hot-toast"
import {
  LogIn,
  Mail,
  LockKeyhole,
  Pizza,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react"

import { useAuth } from "../context/AuthContext"
import { errMsg } from "../utils/format"
import api from "../utils/api"

export default function Login() {
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()

  const { setSession } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()

  const onSubmit = async (values) => {
    try {
      const { data } = await api.post("/auth/login", values)

      setSession(data.data.token, data.data.user)

      toast.success("Welcome back")

      const from = loc.state?.from

      nav(
        from ||
          (data.data.user.role?.toLowerCase() === "admin" ? "/admin" : "/"),
        { replace: true },
      )
    } catch (error) {
      toast.error(errMsg(error))
    }
  }

  return (
    <div className="min-h-screen bg-[#0d1510] px-4 py-10 text-[#f5f5f4] sm:px-6 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[28px] border border-white/10 bg-[#17231a] shadow-2xl shadow-black/30 lg:grid-cols-2">
        <div className="relative hidden min-h-[620px] overflow-hidden border-r border-white/10 bg-gradient-to-br from-[#1d2b20] via-[#17231a] to-[#0d1510] p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
          <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#b8f52a]/10 blur-3xl" />
          <div className="absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-[#b8f52a]/10 blur-3xl" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#b8f52a] !text-[#0d1510]">
              <Pizza size={27} />
            </div>
            <span className="text-2xl font-black tracking-tight text-white">
              PizzaGo
            </span>
          </div>

          <div className="relative z-10">
            <span className="inline-flex rounded-full border border-[#b8f52a]/25 bg-[#b8f52a]/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b8f52a]">
              Freshly made, always delicious
            </span>

            <h2 className="mt-7 text-5xl font-black leading-[1.12] text-white xl:text-6xl">
              Good food.
              <br />
              <span className="text-[#b8f52a]">Good mood.</span>
              <br />
              Every time.
            </h2>

            <p className="mt-6 max-w-sm text-sm leading-7 text-[#a3afa5]">
              Discover your favorite pizzas, customize your order, and enjoy
              freshly prepared food delivered right to your door.
            </p>

            <Link
              to="/menu"
              className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-xl bg-[#b8f52a] px-6 text-sm font-bold !text-[#0d1510] transition hover:-translate-y-0.5 hover:bg-[#9ed91c] hover:!text-[#0d1510]"
            >
              Explore menu
              <ArrowRight size={17} />
            </Link>
          </div>

          <p className="relative z-10 text-xs text-[#a3afa5]">
            Fresh ingredients. Great taste. PizzaGo.
          </p>
        </div>

        <div className="relative flex items-center justify-center px-6 py-12 sm:px-10 lg:px-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#b8f52a]/5 blur-3xl" />

          <div className="relative z-10 w-full max-w-md">
            <div className="mb-9 lg:hidden">
              <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[#b8f52a] !text-[#0d1510]">
                <Pizza size={30} />
              </div>
              <p className="text-xl font-black text-white">PizzaGo</p>
            </div>

            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b8f52a]">
                Welcome back
              </p>

              <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
                Login to your account
              </h1>

              <p className="mt-3 text-sm leading-6 text-[#a3afa5]">
                Enter your account details to continue ordering your favorite
                pizzas.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#dce8dd]">
                  <Mail size={16} className="text-[#b8f52a]" />
                  Email address
                </label>

                <input
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-white/10 bg-[#0d1510] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#68776b] focus:border-[#b8f52a]/60 focus:ring-4 focus:ring-[#b8f52a]/10"
                  {...register("email", {
                    required: "Email is required",
                  })}
                />

                {errors.email && (
                  <p className="mt-2 text-xs font-medium text-red-400">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#dce8dd]">
                  <LockKeyhole size={16} className="text-[#b8f52a]" />
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-white/10 bg-[#0d1510] px-4 py-3.5 pr-12 text-sm text-white outline-none transition placeholder:text-[#68776b] focus:border-[#b8f52a]/60 focus:ring-4 focus:ring-[#b8f52a]/10"
                    {...register("password", {
                      required: "Password is required",
                    })}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#a3afa5] transition hover:text-[#b8f52a]"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-2 text-xs font-medium text-red-400">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="group flex min-h-13 w-full items-center justify-center gap-3 rounded-xl bg-[#b8f52a] px-5 py-3.5 text-sm font-extrabold !text-[#0d1510] shadow-lg shadow-[#b8f52a]/10 transition hover:-translate-y-0.5 hover:bg-[#9ed91c] hover:!text-[#0d1510] hover:shadow-[#b8f52a]/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Logging in..." : "Log in"}
                {!isSubmitting && (
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>

              <div className="flex items-center gap-4">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-[10px] font-bold tracking-[0.2em] text-[#68776b]">
                  NEW HERE?
                </span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              <p className="text-center text-sm text-[#a3afa5]">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  state={loc.state}
                  className="font-bold text-[#b8f52a] transition hover:text-[#d4ff75]"
                >
                  Create account
                </Link>
              </p>
            </form>

            <p className="mt-10 text-center text-xs text-[#68776b]">
              © {new Date().getFullYear()} PizzaGo. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
