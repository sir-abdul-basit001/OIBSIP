const crypto = require("crypto")
const Razorpay = require("razorpay")
const Order = require("../models/Order")
const Payment = require("../models/Payment")
const AppError = require("../utils/AppError")
const asyncHandler = require("../utils/asyncHandler")
const { sendOrderPlacedEmail } = require("../utils/sendEmail")

let client

const getClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET

  if (!keyId || !keySecret) {
    throw new AppError(
      "Razorpay is not configured. Add your test API keys.",
      503,
    )
  }

  if (!client) {
    client = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    })
  }

  return client
}

const getCurrency = () => {
  return (process.env.RAZORPAY_CURRENCY || "INR").toUpperCase()
}

const getSubunitAmount = (amount, currency) => {
  const zeroDecimalCurrencies = ["JPY", "KRW"]
  const threeDecimalCurrencies = ["KWD", "BHD", "OMR"]

  const multiplier = zeroDecimalCurrencies.includes(currency)
    ? 1
    : threeDecimalCurrencies.includes(currency)
      ? 1000
      : 100

  const result = Math.round(Number(amount) * multiplier)

  if (!Number.isSafeInteger(result) || result <= 0) {
    throw new AppError("Invalid payment amount", 400)
  }

  return result
}

const loadPayableOrder = async (orderId, user) => {
  if (!orderId) {
    throw new AppError("Order ID is required", 400)
  }

  const order = await Order.findOne({
    _id: orderId,
    user: user._id,
  })

  if (!order) {
    throw new AppError("Order not found", 404)
  }

  if (order.paymentMethod !== "razorpay") {
    throw new AppError("This order is not an online payment order", 400)
  }

  if (order.status === "Cancelled") {
    throw new AppError("This order is cancelled", 400)
  }

  return order
}

const verifySignature = (
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
) => {
  const secret = process.env.RAZORPAY_KEY_SECRET

  if (!secret || !razorpaySignature) {
    return false
  }

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex")

  const expected = Buffer.from(expectedSignature, "hex")
  const received = Buffer.from(String(razorpaySignature), "hex")

  return (
    expected.length === received.length &&
    received.length === 32 &&
    crypto.timingSafeEqual(expected, received)
  )
}

exports.createPayment = asyncHandler(async (req, res) => {
  const order = await loadPayableOrder(req.body.orderId, req.user)

  if (order.paymentStatus === "paid") {
    throw new AppError("This order is already paid", 400)
  }

  const currency = getCurrency()
  const amount = getSubunitAmount(order.total, currency)

  const existingPayment = await Payment.findOne({
    order: order._id,
    user: req.user._id,
  })

  if (
    existingPayment &&
    existingPayment.status === "created" &&
    existingPayment.amountInSubunits === amount &&
    existingPayment.currency === currency
  ) {
    return res.json({
      success: true,
      data: {
        orderId: order._id,
        razorpayOrderId: existingPayment.razorpayOrderId,
        amount,
        currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    })
  }

  const razorpayOrder = await getClient().orders.create({
    amount,
    currency,
    receipt: String(order._id).slice(-40),
    notes: {
      orderId: String(order._id),
      customerId: String(req.user._id),
    },
  })

  await Payment.findOneAndUpdate(
    { order: order._id },
    {
      $set: {
        user: req.user._id,
        razorpayOrderId: razorpayOrder.id,
        razorpayPaymentId: "",
        razorpaySignature: "",
        amount: Number(order.total),
        amountInSubunits: amount,
        currency,
        status: "created",
      },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  )

  res.json({
    success: true,
    data: {
      orderId: order._id,
      razorpayOrderId: razorpayOrder.id,
      amount,
      currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    },
  })
})

exports.verifyPayment = asyncHandler(async (req, res) => {
  const {
    orderId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body

  const order = await loadPayableOrder(orderId, req.user)

  if (order.paymentStatus === "paid") {
    return res.json({
      success: true,
      message: "Payment already verified",
      data: order,
    })
  }

  const payment = await Payment.findOne({
    order: order._id,
    user: req.user._id,
    razorpayOrderId: razorpay_order_id,
  })

  if (!payment) {
    throw new AppError("Payment record not found for this order", 404)
  }

  if (payment.status === "paid") {
    return res.json({
      success: true,
      message: "Payment already verified",
      data: order,
    })
  }

  if (
    !verifySignature(
      payment.razorpayOrderId,
      razorpay_payment_id,
      razorpay_signature,
    )
  ) {
    throw new AppError("Payment signature verification failed", 400)
  }

  const razorpayPayment = await getClient().payments.fetch(razorpay_payment_id)

  if (
    razorpayPayment.order_id !== payment.razorpayOrderId ||
    Number(razorpayPayment.amount) !== payment.amountInSubunits ||
    razorpayPayment.currency !== payment.currency
  ) {
    throw new AppError("Payment details do not match your order", 400)
  }

  if (razorpayPayment.status !== "captured") {
    if (razorpayPayment.status === "failed") {
      payment.status = "failed"
      await payment.save()
      throw new AppError("Razorpay reports that this payment failed", 400)
    }

    throw new AppError(
      "Payment is not captured yet. Please try again shortly.",
      409,
    )
  }

  payment.status = "paid"
  payment.razorpayPaymentId = razorpay_payment_id
  payment.razorpaySignature = razorpay_signature

  await payment.save()

  order.paymentStatus = "paid"
  await order.save()

  let emailSent = false

  try {
    emailSent = await sendOrderPlacedEmail(order, req.user)
  } catch (error) {
    emailSent = false
  }

  res.json({
    success: true,
    message: "Payment verified successfully",
    emailSent,
    data: order,
  })
})
