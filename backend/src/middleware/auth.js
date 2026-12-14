const jwt = require("jsonwebtoken")
const User = require("../models/User")
const AppError = require("../utils/AppError")
const asyncHandler = require("../utils/asyncHandler")

exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || ""

  if (!header.startsWith("Bearer ")) {
    throw new AppError("Please log in to continue", 401)
  }

  const token = header.slice(7).trim()

  if (!token) {
    throw new AppError("Authentication token is missing", 401)
  }

  let decoded

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET)
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new AppError("Your session has expired. Please log in again", 401)
    }

    if (error.name === "JsonWebTokenError") {
      throw new AppError("Invalid authentication token", 401)
    }

    throw error
  }

  if (!decoded.id) {
    throw new AppError("Invalid authentication token", 401)
  }

  const user = await User.findById(decoded.id)

  if (!user) {
    throw new AppError("This account no longer exists", 401)
  }

  req.user = user
  next()
})

exports.authorize =
  (...roles) =>
  (req, res, next) => {
    const userRole = String(req.user?.role || "").toLowerCase()
    const allowedRoles = roles.map((role) => String(role).toLowerCase())

    if (!allowedRoles.includes(userRole)) {
      return next(new AppError("You do not have permission to do this", 403))
    }

    next()
  }

exports.adminOnly = exports.authorize("admin")
