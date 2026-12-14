const notFound = (req, res, next) => {
  res.status(404)
  next(new Error(`Not found: ${req.originalUrl}`))
}

const errorHandler = (err, req, res, next) => {
  if (err.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image must be 3MB or smaller"
        : err.message
    return res.status(400).json({ success: false, message })
  }

  if (err.message === "Only JPG, PNG or WEBP images are allowed") {
    return res.status(400).json({ success: false, message: err.message })
  }

  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ")
    return res.status(400).json({ success: false, message })
  }

  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid ID" })
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "value"
    return res
      .status(409)
      .json({ success: false, message: `${field} already exists` })
  }

  const status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500
  res.status(status).json({
    success: false,
    message:
      status === 500 && process.env.NODE_ENV === "production"
        ? "Server error"
        : err.message,
  })
}

module.exports = { notFound, errorHandler }
