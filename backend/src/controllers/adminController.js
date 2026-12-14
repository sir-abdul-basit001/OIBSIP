const Order = require("../models/Order")
const User = require("../models/User")
const Pizza = require("../models/Pizza")
const Inventory = require("../models/Inventory")
const asyncHandler = require("../utils/asyncHandler")

exports.stats = asyncHandler(async (req, res) => {
  const paidMatch = {
    paymentStatus: "paid",
    status: { $ne: "Cancelled" },
  }

  const [
    totalOrders,
    totalUsers,
    totalPizzas,
    byStatus,
    revenue,
    recentOrders,
    lowStock,
    topPizzas,
  ] = await Promise.all([
    Order.countDocuments(),

    User.countDocuments({
      role: "customer",
    }),

    Pizza.countDocuments(),

    Order.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),

    Order.aggregate([
      { $match: paidMatch },
      {
        $group: {
          _id: null,
          total: { $sum: "$total" },
        },
      },
    ]),

    Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    Inventory.find({
      $expr: {
        $lte: ["$stock", "$lowStockLimit"],
      },
    })
      .populate("pizza", "name image")
      .sort({ stock: 1 })
      .limit(10)
      .lean(),

    Order.aggregate([
      {
        $match: {
          status: { $ne: "Cancelled" },
        },
      },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.name",
          sold: {
            $sum: "$items.quantity",
          },
        },
      },
      { $sort: { sold: -1 } },
      { $limit: 5 },
    ]),
  ])

  const ordersByStatus = {
    Pending: 0,
    Confirmed: 0,
    Preparing: 0,
    "Out for Delivery": 0,
    Delivered: 0,
    Cancelled: 0,
  }

  byStatus.forEach((item) => {
    if (item._id) {
      ordersByStatus[item._id] = item.count
    }
  })

  res.status(200).json({
    success: true,
    data: {
      totalOrders,
      totalUsers,
      totalPizzas,

      totalRevenue: revenue[0]?.total || 0,

      ordersByStatus,

      recentOrders,

      lowStock,

      topPizzas: topPizzas.map((item) => ({
        name: item._id,
        sold: item.sold,
      })),
    },
  })
})
