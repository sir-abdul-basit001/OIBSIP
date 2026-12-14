const User = require("../models/User")
const Order = require("../models/Order")
const AppError = require("../utils/AppError")
const asyncHandler = require("../utils/asyncHandler")

exports.list = asyncHandler(async (req, res) => {
  const data = await User.find().sort("-createdAt")
  res.json({ success: true, count: data.length, data })
})

exports.updateRole = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id)
    throw new AppError("You cannot change your own role", 400)
  const data = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true, runValidators: true },
  )
  if (!data) throw new AppError("User not found", 404)
  res.json({ success: true, message: "Role updated", data })
})

exports.remove = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id)
    throw new AppError("You cannot delete your own account", 400)
  if (await Order.exists({ user: req.params.id })) {
    throw new AppError("This user has orders and cannot be deleted", 400)
  }
  const data = await User.findByIdAndDelete(req.params.id)
  if (!data) throw new AppError("User not found", 404)
  res.json({ success: true, message: "User deleted" })
})
