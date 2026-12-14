const AppError = require("../utils/AppError")

module.exports = (err, req, res, next) => {
  let statusCode = err.statusCode || 500
  let message = err.message || "Internal server error"

  if (err.name === "ValidationError") {
    statusCode = 400
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ")
  }

  if (err.code === 11000) {
    statusCode = 409
    const field = Object.keys(err.keyValue || {})[0] || "Field"
    message = `${field} already exists`
  }

  if (err.name === "CastError") {
    statusCode = 400
    message = "Invalid resource ID"
  }

  if (err instanceof AppError) {
    statusCode = err.statusCode
    message = err.message
  }

  res.status(statusCode).json({
    success: false,
    message,
  })
}
