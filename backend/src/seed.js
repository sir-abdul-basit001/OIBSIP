require("dotenv").config()
const mongoose = require("mongoose")
const User = require("./models/User")
const Category = require("./models/Category")
const Pizza = require("./models/Pizza")
const Inventory = require("./models/Inventory")

;(async () => {
  try {
    const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
    if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD)
      throw new Error(
        "MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD are required in .env",
      )
    await mongoose.connect(MONGO_URI)

    if (!(await User.findOne({ email: ADMIN_EMAIL.toLowerCase() }))) {
      await User.create({
        name: ADMIN_NAME || "Admin",
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        role: "admin",
      })
      console.log("Admin created")
    } else console.log("Admin already exists")

    const cats = {}
    for (const name of ["Classic", "Veggie", "Meat Lovers"]) {
      cats[name] = await Category.findOneAndUpdate(
        { name },
        { name },
        { upsert: true, new: true },
      )
    }

    const menu = [
      ["Margherita", "Tomato sauce, mozzarella, basil", "Classic", 600],
      ["Garden Veggie", "Peppers, onions, olives, mushrooms", "Veggie", 700],
      ["Pepperoni", "Mozzarella and pepperoni", "Meat Lovers", 850],
    ]
    for (const [name, description, cat, price] of menu) {
      if (await Pizza.exists({ name })) continue
      const p = await Pizza.create({
        name,
        description,
        category: cats[cat]._id,
        price,
      })
      await Inventory.create({ pizza: p._id, stock: 50 })
    }
    console.log("Seed finished")
  } catch (e) {
    console.error(e.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
})()
