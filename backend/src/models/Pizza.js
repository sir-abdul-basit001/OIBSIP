const mongoose = require("mongoose")

const pizzaSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Pizza name is required"],
      unique: true,
      trim: true,
      maxlength: 80,
    },
    description: { type: String, trim: true, default: "" },
    image: { type: String, trim: true, default: "" },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true },
)

pizzaSchema.index({ name: "text", description: "text" })

module.exports = mongoose.model("Pizza", pizzaSchema)
