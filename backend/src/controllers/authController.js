const User = require("../models/User")
const AppError = require("../utils/AppError")
const asyncHandler = require("../utils/asyncHandler")
const generateToken = require("../utils/generateToken")

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  address: user.address,
  role: user.role,
})

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, address } = req.body

  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase()

  const existingUser = await User.findOne({
    email: normalizedEmail,
  })

  if (existingUser) {
    throw new AppError("Email already registered", 409)
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    phone,
    address,
    role: "customer",
  })

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: {
      token: generateToken(user._id),
      user: publicUser(user),
    },
  })
})

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase()

  const user = await User.findOne({
    email: normalizedEmail,
  }).select("+password")

  if (!user || !(await user.matchPassword(String(password || "")))) {
    throw new AppError("Invalid email or password", 401)
  }

  res.json({
    success: true,
    message: "Login successful",
    data: {
      token: generateToken(user._id),
      user: publicUser(user),
    },
  })
})

exports.getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: publicUser(req.user),
  })
})

exports.updateMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password")

  if (!user) {
    throw new AppError("User not found", 404)
  }

  ;["name", "phone", "address"].forEach((field) => {
    if (req.body[field] !== undefined) {
      user[field] = req.body[field]
    }
  })

  if (req.body.newPassword) {
    if (
      !req.body.currentPassword ||
      !(await user.matchPassword(req.body.currentPassword))
    ) {
      throw new AppError("Current password is incorrect", 400)
    }

    if (String(req.body.newPassword).length < 8) {
      throw new AppError("New password must contain at least 8 characters", 400)
    }

    user.password = req.body.newPassword
  }

  await user.save()

  res.json({
    success: true,
    message: "Profile updated successfully",
    data: publicUser(user),
  })
})
