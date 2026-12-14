const mongoose = require("mongoose")

const Order = require("../models/Order")
const Pizza = require("../models/Pizza")
const Inventory = require("../models/Inventory")
const AppError = require("../utils/AppError")
const asyncHandler = require("../utils/asyncHandler")

const { sendOrderPlacedEmail, sendStatusEmail } = require("../utils/sendEmail")

const TRANSITIONS = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Preparing", "Cancelled"],
  Preparing: ["Out for Delivery", "Cancelled"],
  "Out for Delivery": ["Delivered", "Cancelled"],
  Delivered: [],
  Cancelled: [],
}

// Send emails without causing an otherwise successful order operation to fail.
const safeEmail = async (emailFunction, ...args) => {
  try {
    return await emailFunction(...args)
  } catch (error) {
    console.error("Order email error:", error)
    return false
  }
}

// Return reserved stock.
const returnStock = async (lines) => {
  if (!lines.length) return

  await Inventory.bulkWrite(
    lines.map((line) => ({
      updateOne: {
        filter: { pizza: line.pizza },
        update: {
          $inc: { stock: line.quantity },
        },
      },
    })),
  )
}

// Restore stock only once per order.
exports.restoreStockOnce = async (order) => {
  if (order.stockRestored) return

  await returnStock(order.items)

  order.stockRestored = true
}

// CREATE ORDER
exports.create = asyncHandler(async (req, res) => {
  const { items, deliveryAddress, phone, paymentMethod, notes } = req.body

  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError("Your cart is empty", 400)
  }

  if (!deliveryAddress?.trim()) {
    throw new AppError("Delivery address is required", 400)
  }

  if (!phone?.trim()) {
    throw new AppError("Phone number is required", 400)
  }

  if (!["cod", "razorpay"].includes(paymentMethod)) {
    throw new AppError("Invalid payment method", 400)
  }

  // Validate and merge duplicate pizza entries.
  const wanted = new Map()

  for (const item of items) {
    if (
      !mongoose.Types.ObjectId.isValid(item.pizza) ||
      !Number.isInteger(Number(item.quantity)) ||
      Number(item.quantity) < 1
    ) {
      throw new AppError("Invalid cart item", 400)
    }

    const pizzaId = String(item.pizza)

    wanted.set(pizzaId, (wanted.get(pizzaId) || 0) + Number(item.quantity))
  }

  const ids = [...wanted.keys()]

  const pizzas = await Pizza.find({
    _id: { $in: ids },
  })

  if (pizzas.length !== ids.length) {
    throw new AppError("One or more pizzas do not exist", 400)
  }

  for (const pizza of pizzas) {
    if (!pizza.isAvailable) {
      throw new AppError(`${pizza.name} is not available right now`, 400)
    }
  }

  const reserved = []
  let order

  try {
    // Reserve stock before creating the order.
    for (const pizza of pizzas) {
      const quantity = wanted.get(String(pizza._id))

      const inventory = await Inventory.findOneAndUpdate(
        {
          pizza: pizza._id,
          stock: { $gte: quantity },
        },
        {
          $inc: { stock: -quantity },
        },
        {
          new: true,
        },
      )

      if (!inventory) {
        throw new AppError(`Not enough stock for ${pizza.name}`, 400)
      }

      reserved.push({
        pizza: pizza._id,
        quantity,
      })
    }

    // Always use prices stored in MongoDB.
    const orderItems = pizzas.map((pizza) => ({
      pizza: pizza._id,
      name: pizza.name,
      price: pizza.price,
      quantity: wanted.get(String(pizza._id)),
    }))

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    )

    const deliveryFee = Math.max(Number(process.env.DELIVERY_FEE) || 0, 0)

    order = await Order.create({
      user: req.user._id,
      items: orderItems,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      deliveryAddress: deliveryAddress.trim(),
      phone: phone.trim(),
      notes: notes?.trim() || "",
      paymentMethod,
      paymentStatus: "pending",
      status: "Pending",
      statusHistory: [{ status: "Pending" }],
    })
  } catch (error) {
    // Roll back reserved stock if order creation fails.
    if (reserved.length) {
      try {
        await returnStock(reserved)
      } catch (stockError) {
        console.error("Stock rollback failed:", stockError)
      }
    }

    throw error
  }

  // Email is sent after the order is successfully created.
  let emailSent = null

  if (paymentMethod === "cod") {
    emailSent = await safeEmail(sendOrderPlacedEmail, order, req.user)
  }

  res.status(201).json({
    success: true,
    message: "Order placed successfully",
    emailSent,
    data: order,
  })
})

// CUSTOMER ORDER HISTORY
exports.myOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({
    user: req.user._id,
  }).sort({ createdAt: -1 })

  res.json({
    success: true,
    count: orders.length,
    data: orders,
  })
})

// GET SINGLE ORDER
exports.getOne = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email phone",
  )

  if (!order) {
    throw new AppError("Order not found", 404)
  }

  const ownerId = String(order.user?._id || order.user)

  if (req.user.role !== "admin" && ownerId !== String(req.user._id)) {
    throw new AppError("Order not found", 404)
  }

  res.json({
    success: true,
    data: order,
  })
})

// ADMIN ORDER LIST
exports.listAll = asyncHandler(async (req, res) => {
  const filter = {}

  if (req.query.status) {
    if (!Order.STATUSES.includes(req.query.status)) {
      throw new AppError("Invalid order status", 400)
    }

    filter.status = req.query.status
  }

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1)

  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100)

  const [total, orders] = await Promise.all([
    Order.countDocuments(filter),

    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ])

  res.json({
    success: true,
    count: orders.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: orders,
  })
})

// UPDATE ORDER STATUS
exports.updateStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email",
  )

  if (!order) {
    throw new AppError("Order not found", 404)
  }

  const next = req.body.status

  if (!next || !TRANSITIONS[order.status]?.includes(next)) {
    throw new AppError(
      `Cannot change status from ${order.status} to ${next}`,
      400,
    )
  }

  // Restore stock when cancelling.
  if (next === "Cancelled") {
    await exports.restoreStockOnce(order)
  }

  order.status = next

  order.statusHistory.push({
    status: next,
    at: new Date(),
  })

  // COD payment is completed when the order is delivered.
  if (next === "Delivered" && order.paymentMethod === "cod") {
    order.paymentStatus = "paid"
  }

  await order.save()

  const emailSent = await safeEmail(sendStatusEmail, order, order.user)

  res.json({
    success: true,
    message: `Order is now ${next}`,
    emailSent,
    data: order,
  })
})

// CUSTOMER CANCEL ORDER
exports.cancelMine = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id,
  })

  if (!order) {
    throw new AppError("Order not found", 404)
  }

  if (order.status !== "Pending") {
    throw new AppError("Only pending orders can be cancelled", 400)
  }

  await exports.restoreStockOnce(order)

  order.status = "Cancelled"

  order.statusHistory.push({
    status: "Cancelled",
    at: new Date(),
  })

  await order.save()

  const emailSent = await safeEmail(sendStatusEmail, order, req.user)

  res.json({
    success: true,
    message: "Order cancelled successfully",
    emailSent,
    data: order,
  })
})
