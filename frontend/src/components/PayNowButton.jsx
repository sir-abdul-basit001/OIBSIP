import { useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"
import { CreditCard, LoaderCircle } from "lucide-react"

import { useAuth } from "../context/AuthContext"
import api from "../utils/api"
import { APP_NAME, errMsg, shortId } from "../utils/format"

let razorpayScriptPromise

const loadScript = () => {
  if (window.Razorpay) return Promise.resolve(true)

  if (razorpayScriptPromise) return razorpayScriptPromise

  razorpayScriptPromise = new Promise((resolve) => {
    const script = document.createElement("script")

    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.async = true

    script.onload = () => resolve(Boolean(window.Razorpay))
    script.onerror = () => {
      razorpayScriptPromise = null
      resolve(false)
    }

    document.body.appendChild(script)
  })

  return razorpayScriptPromise
}

export default function PayNowButton({ order, onPaid, autoStart = false }) {
  const { user } = useAuth()
  const [busy, setBusy] = useState(false)
  const started = useRef(false)
  const busyRef = useRef(false)

  const setProcessing = (value) => {
    busyRef.current = value
    setBusy(value)
  }

  const pay = async () => {
    if (busyRef.current) return

    if (!order?._id) {
      toast.error("Order information is missing.")
      return
    }

    if (order.paymentStatus === "paid") {
      toast.success("This order is already paid.")
      return
    }

    setProcessing(true)

    try {
      const scriptLoaded = await loadScript()

      if (!scriptLoaded) {
        throw new Error(
          "Could not load Razorpay. Check your internet connection.",
        )
      }

      const { data } = await api.post("/payments/create", {
        orderId: order._id,
      })

      const paymentData = data?.data

      if (
        !paymentData?.keyId ||
        !paymentData?.razorpayOrderId ||
        !paymentData?.amount
      ) {
        throw new Error("Invalid payment details received from server.")
      }

      const options = {
        key: paymentData.keyId,
        amount: paymentData.amount,
        currency: paymentData.currency,
        order_id: paymentData.razorpayOrderId,
        name: APP_NAME,
        description: `Order #${shortId(order._id)}`,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: order.phone || "",
        },
        theme: {
          color: "#ff5a1f",
        },
        handler: async (response) => {
          try {
            const verification = await api.post("/payments/verify", {
              orderId: order._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            })

            const result =
              verification.data?.data?.order || verification.data?.data

            toast.success("Payment successful!")

            if (verification.data?.emailSent === false) {
              toast(
                "Payment saved, but the confirmation email could not be sent.",
              )
            }

            if (onPaid && result) {
              onPaid(result)
            }
          } catch (error) {
            toast.error(errMsg(error))
          } finally {
            setProcessing(false)
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false)
          },
          escape: true,
          confirm_close: true,
        },
      }

      const razorpay = new window.Razorpay(options)

      razorpay.on("payment.failed", (response) => {
        toast.error(
          response.error?.description || "Payment failed. Please try again.",
        )

        setProcessing(false)
      })

      razorpay.open()
    } catch (error) {
      toast.error(error.response ? errMsg(error) : error.message)
      setProcessing(false)
    }
  }

  useEffect(() => {
    if (autoStart && !started.current) {
      started.current = true
      pay()
    }
  }, [])

  return (
    <button
      type="button"
      onClick={pay}
      disabled={busy || order?.paymentStatus === "paid"}
      className="
        group inline-flex items-center justify-center gap-2.5
        rounded-xl border border-orange-400/30
        bg-gradient-to-r from-[#ff6b35] to-[#e8470c]
        px-5 py-3 text-sm font-bold text-white
        shadow-lg shadow-orange-950/30
        transition-all duration-200
        hover:-translate-y-0.5
        hover:from-[#ff7848] hover:to-[#f15a1a]
        hover:shadow-xl hover:shadow-orange-900/40
        active:translate-y-0
        disabled:cursor-not-allowed disabled:opacity-60
      "
    >
      {busy ? (
        <LoaderCircle className="h-4 w-4 animate-spin" />
      ) : (
        <CreditCard className="h-4 w-4 transition-transform group-hover:scale-110" />
      )}

      <span>
        {order?.paymentStatus === "paid"
          ? "Paid"
          : busy
            ? "Processing..."
            : "Pay now"}
      </span>
    </button>
  )
}
