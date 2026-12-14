const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
const morgan = require("morgan")
const rateLimit = require("express-rate-limit")

const { notFound, errorHandler } = require("./middleware/error")

const app = express()

app.set("trust proxy", 1)

app.use(helmet())

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
        return callback(null, true)
      }

      return callback(new Error("Origin not allowed by CORS"))
    },
    credentials: true,
  }),
)

app.use(express.json({ limit: "1mb" }))
app.use(express.urlencoded({ extended: true, limit: "1mb" }))

if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"))
}

app.use(
  "/api/auth",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many authentication requests. Please try again later.",
    },
  }),
)

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is running",
  })
})

app.get("/api/config", (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      deliveryFee: Number(process.env.DELIVERY_FEE) || 0,
      currency: process.env.CURRENCY || "INR",
    },
  })
})

app.use("/api/auth", require("./routes/authRoutes"))
app.use("/api/categories", require("./routes/categoryRoutes"))
app.use("/api/pizzas", require("./routes/pizzaRoutes"))
app.use("/api/orders", require("./routes/orderRoutes"))
app.use("/api/payments", require("./routes/paymentRoutes"))
app.use("/api/inventory", require("./routes/inventoryRoutes"))
app.use("/api/users", require("./routes/userRoutes"))
app.use("/api/admin", require("./routes/adminRoutes"))
app.use("/api/uploads", require("./routes/uploadRoutes"))

app.use(notFound)
app.use(errorHandler)

module.exports = app
