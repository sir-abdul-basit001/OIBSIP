const mongoose = require("mongoose")

const inventorySchema = new mongoose.Schema(
  {
    pizza: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pizza",
      required: true,
      unique: true,
    },
    stock: { type: Number, required: true, min: 0, default: 0 },
    lowStockLimit: { type: Number, min: 0, default: 5 },
  },
  { timestamps: true },
)

module.exports = mongoose.model("Inventory", inventorySchema)
