const Inventory = require("../models/Inventory")
const AppError = require("../utils/AppError")
const asyncHandler = require("../utils/asyncHandler")

exports.list = asyncHandler(async (req, res) => {
  const data = await Inventory.find()
    .populate("pizza", "name image isAvailable")
    .sort("stock")
  res.json({ success: true, count: data.length, data })
})

exports.update = asyncHandler(async (req, res) => {
  const { stock, lowStockLimit } = req.body
  const data = await Inventory.findOneAndUpdate(
    { pizza: req.params.pizzaId },
    { stock, lowStockLimit },
    { new: true, runValidators: true, omitUndefined: true },
  ).populate("pizza", "name")
  if (!data) throw new AppError("Inventory record not found", 404)
  res.json({ success: true, message: "Inventory updated", data })
})
