import { useEffect, useState } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import toast from "react-hot-toast"
import {
  MapPin,
  Phone,
  MessageSquare,
  CreditCard,
  ArrowRight,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react"

import api from "../utils/api"
import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"
import { errMsg, money } from "../utils/format"

export default function Checkout() {
  const { user } = useAuth()
  const { items, subtotal, deliveryFee, clear, issues, refresh } = useCart()
  const navigate = useNavigate()

  const [placing, setPlacing] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      deliveryAddress: user?.address || "",
      phone: user?.phone || "",
      notes: "",
      paymentMethod: "razorpay",
    },
  })

  useEffect(() => {
    refresh()
  }, [refresh])

  const hasIssues = Object.keys(issues || {}).length > 0

  if (items.length === 0 && !placing) {
    return <Navigate to="/cart" replace />
  }

  const onSubmit = async (values) => {
    if (placing || hasIssues) return

    setPlacing(true)

    try {
      const { data } = await api.post("/orders", {
        items: items.map((item) => ({
          pizza: item.pizza,
          quantity: item.quantity,
        })),
        deliveryAddress: values.deliveryAddress.trim(),
        phone: values.phone.trim(),
        notes: values.notes.trim(),
        paymentMethod: values.paymentMethod,
      })

      const order = data?.data?.order || data?.data

      if (!order?._id) {
        throw new Error(
          "Order was created, but the server returned an invalid response.",
        )
      }

      clear()

      if (values.paymentMethod === "cod") {
        toast.success("Order placed successfully")

        if (data.emailSent === false) {
          toast("Order saved, but the confirmation email could not be sent.")
        }

        navigate(`/orders/${order._id}`, { replace: true })
      } else {
        navigate(`/orders/${order._id}?pay=1`, { replace: true })
      }
    } catch (error) {
      toast.error(errMsg(error))
      setPlacing(false)
    }
  }

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[#1d2b20] via-[#17231a] to-[#0d1510] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#b8f52a]/10 blur-[90px]" />

        <div className="relative">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#b8f52a]">
            <CreditCard className="h-4 w-4" />
            Almost there
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Complete your order
          </h1>

          <p className="mt-2 max-w-lg text-sm leading-6 text-[#a3afa5]">
            Add your delivery information and select your preferred payment
            method. Your fresh pizza is almost ready.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#b8f52a]/20 bg-[#b8f52a]/10 px-4 py-2 text-xs font-semibold text-[#d4ff75]">
            <ShieldCheck className="h-4 w-4" />
            Secure checkout
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-7 rounded-[26px] border border-white/10 bg-gradient-to-br from-[#1d2b20] via-[#17231a] to-[#111b14] p-5 shadow-xl shadow-black/10 sm:p-7"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-[#b8f52a]">
              <MapPin className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-[0.18em]">
                Delivery information
              </span>
            </div>

            <h2 className="text-xl font-bold text-white">
              Where should we deliver?
            </h2>
            <p className="mt-1 text-sm text-[#849187]">
              Enter your contact and delivery details.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#dce8dd]">
                <MapPin className="h-4 w-4 text-[#b8f52a]" />
                Delivery address
              </label>

              <textarea
                rows={3}
                className="w-full resize-y rounded-xl border border-white/10 bg-[#0d1510]/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#647168] focus:border-[#b8f52a]/50 focus:ring-2 focus:ring-[#b8f52a]/10"
                placeholder="Enter your complete delivery address"
                {...register("deliveryAddress", {
                  required: "Delivery address is required",
                })}
              />

              {errors.deliveryAddress && (
                <p className="mt-2 text-xs font-medium text-red-400">
                  {errors.deliveryAddress.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#dce8dd]">
                <Phone className="h-4 w-4 text-[#b8f52a]" />
                Phone number
              </label>

              <input
                className="w-full rounded-xl border border-white/10 bg-[#0d1510]/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#647168] focus:border-[#b8f52a]/50 focus:ring-2 focus:ring-[#b8f52a]/10"
                placeholder="Enter your phone number"
                {...register("phone", {
                  required: "Phone is required",
                  pattern: {
                    value: /^[0-9+\-\s]{7,15}$/,
                    message: "Enter a valid phone number",
                  },
                })}
              />

              {errors.phone && (
                <p className="mt-2 text-xs font-medium text-red-400">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#dce8dd]">
                <MessageSquare className="h-4 w-4 text-[#b8f52a]" />
                Delivery notes
                <span className="text-xs font-normal text-[#647168]">
                  Optional
                </span>
              </label>

              <input
                className="w-full rounded-xl border border-white/10 bg-[#0d1510]/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#647168] focus:border-[#b8f52a]/50 focus:ring-2 focus:ring-[#b8f52a]/10"
                maxLength={300}
                placeholder="Any special delivery instructions?"
                {...register("notes")}
              />
            </div>
          </div>

          <div className="border-t border-white/10 pt-6">
            <div className="mb-4 flex items-center gap-2 text-[#b8f52a]">
              <CreditCard className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-[0.18em]">
                Payment method
              </span>
            </div>

            <h2 className="mb-4 text-xl font-bold text-white">
              Choose how to pay
            </h2>

            <div className="space-y-3">
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-[#0d1510]/60 p-4 transition hover:border-[#b8f52a]/40 has-[:checked]:border-[#b8f52a]/50 has-[:checked]:bg-[#b8f52a]/[0.06]">
                <input
                  type="radio"
                  value="razorpay"
                  className="mt-1 h-4 w-4 accent-[#b8f52a]"
                  {...register("paymentMethod")}
                />

                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#b8f52a]/10 text-[#b8f52a]">
                  <CreditCard className="h-5 w-5" />
                </span>

                <span className="flex-1">
                  <span className="block text-sm font-bold text-white">
                    Pay online
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-[#849187]">
                    Secure payment through Razorpay test mode.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-[#0d1510]/60 p-4 transition hover:border-[#b8f52a]/40 has-[:checked]:border-[#b8f52a]/50 has-[:checked]:bg-[#b8f52a]/[0.06]">
                <input
                  type="radio"
                  value="cod"
                  className="mt-1 h-4 w-4 accent-[#b8f52a]"
                  {...register("paymentMethod")}
                />

                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#b8f52a]/10 text-[#b8f52a]">
                  <Wallet className="h-5 w-5" />
                </span>

                <span className="flex-1">
                  <span className="block text-sm font-bold text-white">
                    Cash on delivery
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-[#849187]">
                    Pay when your order arrives.
                  </span>
                </span>
              </label>
            </div>
          </div>

          {hasIssues && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm leading-6 text-red-300">
              Some items in your cart are unavailable or low on stock. Go back
              to your cart to fix this.
            </div>
          )}

          <button
            type="submit"
            className="flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#b8f52a] px-4 py-3 text-sm font-extrabold text-[#142014] shadow-lg shadow-[#b8f52a]/10 transition hover:bg-[#d4ff75] disabled:cursor-not-allowed disabled:opacity-40"
            disabled={placing || hasIssues || items.length === 0}
          >
            {placing ? "Placing order..." : "Place order"}
            {!placing && <ArrowRight className="h-4 w-4" />}
          </button>

          <p className="text-center text-xs text-[#647168]">
            Your order details are securely submitted to PizzaGo.
          </p>
        </form>

        <aside className="h-fit rounded-[26px] border border-white/10 bg-gradient-to-br from-[#1d2b20] via-[#17231a] to-[#111b14] p-5 shadow-xl shadow-black/20 lg:sticky lg:top-6 sm:p-6">
          <div className="mb-6">
            <div className="mb-2 flex items-center gap-2 text-[#b8f52a]">
              <ShoppingCartIcon />
              <span className="text-xs font-bold uppercase tracking-[0.18em]">
                Your order
              </span>
            </div>

            <h2 className="text-2xl font-extrabold text-white">
              Order summary
            </h2>
            <p className="mt-1 text-sm text-[#849187]">
              Review your items before placing the order.
            </p>
          </div>

          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.pizza}
                className="flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#dce8dd]">
                    {item.name}
                  </p>
                  <p className="mt-1 text-xs text-[#849187]">
                    Quantity: {item.quantity}
                  </p>
                </div>

                <span className="shrink-0 text-sm font-bold text-white">
                  {money(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="my-5 border-t border-white/10" />

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-[#a3afa5]">
              <span>Subtotal</span>
              <span className="font-semibold text-white">
                {money(subtotal)}
              </span>
            </div>

            <div className="flex justify-between text-[#a3afa5]">
              <span>Delivery fee</span>
              <span className="font-semibold text-white">
                {deliveryFee === null ? "Added by server" : money(deliveryFee)}
              </span>
            </div>

            <div className="flex justify-between text-[#a3afa5]">
              <span>Total items</span>
              <span className="font-semibold text-white">
                {items.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            </div>
          </div>

          <div className="my-5 border-t border-white/10" />

          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold text-[#dce8dd]">
              Estimated total
            </span>
            <span className="text-2xl font-extrabold text-[#b8f52a]">
              {money(subtotal + (deliveryFee || 0))}
            </span>
          </div>

          <div className="mt-5 rounded-xl border border-[#b8f52a]/15 bg-[#b8f52a]/[0.05] p-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#d4ff75]">
              <Truck className="h-4 w-4" />
              Freshly prepared for you
            </div>
            <p className="mt-1 text-xs leading-5 text-[#849187]">
              Your final order amount will be confirmed by the server.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}

function ShoppingCartIcon() {
  return <CreditCard className="h-4 w-4" />
}
