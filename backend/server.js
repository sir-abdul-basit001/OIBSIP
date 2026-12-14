require("dotenv").config()

const app = require("./src/app")
const connectDB = require("./src/config/db")
const mongoose = require("mongoose")

const PORT = Number(process.env.PORT) || 5000

const requiredEnv = ["MONGO_URI", "JWT_SECRET"]

async function startServer() {
  try {
    for (const key of requiredEnv) {
      if (!process.env[key]) {
        throw new Error(`${key} is missing in .env`)
      }
    }

    await connectDB()

    const server = app.listen(PORT, () => {
      console.log("-----------------------------------")
      console.log("PizzaGo API started successfully")
      console.log(`Server: http://localhost:${PORT}`)
      console.log(`Health: http://localhost:${PORT}/api/health`)
      console.log("-----------------------------------")
    })

    let shuttingDown = false

    const shutdown = (signal) => {
      if (shuttingDown) return
      shuttingDown = true

      console.log(`${signal} received. Closing server...`)

      server.close(async (error) => {
        if (error) {
          console.error("HTTP server shutdown error:", error)
        }

        try {
          await mongoose.connection.close()
          console.log("MongoDB connection closed.")
        } catch (dbError) {
          console.error("MongoDB shutdown error:", dbError)
        }

        process.exit(error ? 1 : 0)
      })
    }

    process.on("SIGTERM", () => shutdown("SIGTERM"))
    process.on("SIGINT", () => shutdown("SIGINT"))
  } catch (error) {
    console.error("Server startup failed:", error.message)
    process.exit(1)
  }
}

startServer()
