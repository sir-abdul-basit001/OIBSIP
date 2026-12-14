import { Link, useLocation, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import toast from "react-hot-toast"
import {
  UserRound,
  Mail,
  LockKeyhole,
  UserPlus,
  Phone,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react"

import { useAuth } from "../context/AuthContext"
import { errMsg } from "../utils/format"
import api from "../utils/api"
import PasswordInput from "../components/PasswordInput"

export default function Register() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm()

  const { setSession } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()

  const onSubmit = async ({ confirmPassword, ...values }) => {
    try {
      const { data } = await api.post("/auth/register", values)

      setSession(data.data.token, data.data.user)

      toast.success("Account created")

      nav(loc.state?.from || "/", { replace: true })
    } catch (error) {
      toast.error(errMsg(error))
    }
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#0d1510]/80 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#849187] focus:border-[#b8f52a]/60 focus:ring-4 focus:ring-[#b8f52a]/10"

  const labelClass =
    "mb-2.5 flex items-center gap-2 text-sm font-semibold text-[#dce8dd]"

  const iconClass = "h-4 w-4 text-[#b8f52a]"

  return (
    <div className="relative mx-auto max-w-lg overflow-hidden py-8 sm:py-12">
      <div className="pointer-events-none absolute -left-20 top-20 h-64 w-64 rounded-full bg-[#b8f52a]/[0.07] blur-[100px]" />
      <div className="pointer-events-none absolute -right-20 bottom-20 h-64 w-64 rounded-full bg-[#b8f52a]/[0.05] blur-[100px]" />

      <div className="relative">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-[22px] border border-[#b8f52a]/25 bg-gradient-to-br from-[#b8f52a]/20 to-[#17231a] shadow-[0_0_40px_rgba(184,245,42,0.12)]">
            <UserPlus className="h-7 w-7 text-[#b8f52a]" />
          </div>

          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#b8f52a]/20 bg-[#b8f52a]/[0.07] px-3 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#b8f52a]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b8f52a]">
              Join PizzaGo
            </span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Create your account
          </h1>

          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#a3afa5]">
            Your favorite pizzas are just a few steps away. Create an account
            and start ordering.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-[28px] border border-white/10 bg-gradient-to-br from-[#1d2b20] via-[#17231a] to-[#0d1510] p-6 shadow-2xl shadow-black/30 sm:p-9"
        >
          <div className="mb-7 flex items-center justify-between border-b border-white/[0.07] pb-5">
            <div>
              <h2 className="text-lg font-bold text-white">Sign up</h2>
              <p className="mt-1 text-xs text-[#849187]">
                Enter your details below
              </p>
            </div>

            <div className="grid h-10 w-10 place-items-center rounded-xl border border-[#b8f52a]/15 bg-[#b8f52a]/[0.07]">
              <ShieldCheck className="h-5 w-5 text-[#b8f52a]" />
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>
                <UserRound className={iconClass} />
                Full name
              </label>
              <input
                className={inputClass}
                placeholder="Enter your full name"
                {...register("name", {
                  required: "Name is required",
                  maxLength: {
                    value: 60,
                    message: "Name is too long",
                  },
                })}
              />
              {errors.name && (
                <p className="mt-2 text-xs font-medium text-red-400">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>
                <Mail className={iconClass} />
                Email address
              </label>
              <input
                type="email"
                className={inputClass}
                placeholder="you@example.com"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^\S+@\S+\.\S+$/,
                    message: "Enter a valid email",
                  },
                })}
              />
              {errors.email && (
                <p className="mt-2 text-xs font-medium text-red-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>
                <Phone className={iconClass} />
                Phone number
                <span className="ml-auto text-[10px] font-medium text-[#849187]">
                  OPTIONAL
                </span>
              </label>
              <input
                className={inputClass}
                type="tel"
                placeholder="Enter your phone number"
                {...register("phone")}
              />
            </div>

            <div>
              <label className={labelClass}>
                <LockKeyhole className={iconClass} />
                Password
              </label>
              <PasswordInput
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 8,
                    message: "Use at least 8 characters",
                  },
                })}
              />
              {errors.password && (
                <p className="mt-2 text-xs font-medium text-red-400">
                  {errors.password.message}
                </p>
              )}
              <p className="mt-2 text-[11px] text-[#849187]">
                Use at least 8 characters for your password.
              </p>
            </div>

            <div>
              <label className={labelClass}>
                <LockKeyhole className={iconClass} />
                Confirm password
              </label>
              <PasswordInput
                {...register("confirmPassword", {
                  required: "Please confirm your password",
                  validate: (value) =>
                    value === watch("password") || "Passwords do not match",
                })}
              />
              {errors.confirmPassword && (
                <p className="mt-2 text-xs font-medium text-red-400">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="group mt-8 flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#b8f52a] px-5 text-sm font-extrabold text-[#10190d] shadow-[0_8px_25px_rgba(184,245,42,0.13)] transition duration-300 hover:bg-[#d4ff75] hover:shadow-[0_8px_30px_rgba(184,245,42,0.22)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#10190d]/30 border-t-[#10190d]" />
                Creating account...
              </>
            ) : (
              <>
                Create account
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/[0.08]" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#849187]">
              Already a member?
            </span>
            <div className="h-px flex-1 bg-white/[0.08]" />
          </div>

          <p className="text-center text-sm text-[#a3afa5]">
            Already have an account?{" "}
            <Link
              to="/login"
              state={loc.state}
              className="font-bold text-[#b8f52a] transition hover:text-[#d4ff75]"
            >
              Log in
            </Link>
          </p>
        </form>

        <p className="mt-6 text-center text-[11px] text-[#849187]">
          <ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-[#b8f52a]" />
          Your account information is securely protected.
        </p>
      </div>
    </div>
  )
}
