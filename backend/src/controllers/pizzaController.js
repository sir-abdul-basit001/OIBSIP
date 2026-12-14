const Pizza = require("../models/Pizza")
const Inventory = require("../models/Inventory")
const Category = require("../models/Category")
const AppError = require("../utils/AppError")
const asyncHandler = require("../utils/asyncHandler")

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const SORTS = {
  newest: "-createdAt",
  price_asc: "price",
  price_desc: "-price",
  name: "name",
}

// GET /api/pizzas
exports.list = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    available,
    minPrice,
    maxPrice,
    sort = "newest",
  } = req.query

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1)
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50)

  const filter = {}

  if (search) {
    filter.name = {
      $regex: escapeRegex(search),
      $options: "i",
    }
  }

  if (category) filter.category = category

  if (available === "true") filter.isAvailable = true
  if (available === "false") filter.isAvailable = false

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {}

    if (minPrice !== undefined && minPrice !== "") {
      const value = Number(minPrice)
      if (!Number.isFinite(value) || value < 0) {
        throw new AppError("Invalid minimum price", 400)
      }
      filter.price.$gte = value
    }

    if (maxPrice !== undefined && maxPrice !== "") {
      const value = Number(maxPrice)
      if (!Number.isFinite(value) || value < 0) {
        throw new AppError("Invalid maximum price", 400)
      }
      filter.price.$lte = value
    }

    if (
      filter.price.$gte !== undefined &&
      filter.price.$lte !== undefined &&
      filter.price.$gte > filter.price.$lte
    ) {
      throw new AppError("Minimum price cannot exceed maximum price", 400)
    }
  }

  const [total, pizzas] = await Promise.all([
    Pizza.countDocuments(filter),
    Pizza.find(filter)
      .populate("category", "name")
      .sort(SORTS[sort] || SORTS.newest)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ])

  const inventories = await Inventory.find({
    pizza: { $in: pizzas.map((pizza) => pizza._id) },
  }).lean()

  const stockMap = new Map(
    inventories.map((item) => [String(item.pizza), item.stock]),
  )

  const data = pizzas.map((pizza) => ({
    ...pizza,
    stock: stockMap.get(String(pizza._id)) ?? 0,
  }))

  res.json({
    success: true,
    count: data.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data,
  })
})

// GET /api/pizzas/:id
exports.getOne = asyncHandler(async (req, res) => {
  const pizza = await Pizza.findById(req.params.id).populate("category", "name")

  if (!pizza) throw new AppError("Pizza not found", 404)

  const inventory = await Inventory.findOne({ pizza: pizza._id })

  res.json({
    success: true,
    data: {
      ...pizza.toObject(),
      stock: inventory?.stock ?? 0,
    },
  })
})

// POST /api/pizzas
exports.create = asyncHandler(async (req, res) => {
  const { name, description, image, category, price, isAvailable, stock } =
    req.body

  if (!name || !image || !category || price === undefined) {
    throw new AppError("Please provide all required pizza fields", 400)
  }

  const numericPrice = Number(price)
  const numericStock = Number(stock ?? 0)

  if (!Number.isFinite(numericPrice) || numericPrice < 0) {
    throw new AppError("Please provide a valid pizza price", 400)
  }

  if (!Number.isInteger(numericStock) || numericStock < 0) {
    throw new AppError("Stock must be a non-negative whole number", 400)
  }

  if (!(await Category.exists({ _id: category }))) {
    throw new AppError("Category not found", 404)
  }

  const pizza = await Pizza.create({
    name: name.trim(),
    description: String(description || "").trim(),
    image,
    category,
    price: numericPrice,
    isAvailable: isAvailable ?? true,
  })

  try {
    await Inventory.create({
      pizza: pizza._id,
      stock: numericStock,
    })
  } catch (error) {
    await Pizza.findByIdAndDelete(pizza._id)
    throw error
  }

  const populated = await Pizza.findById(pizza._id).populate("category", "name")

  res.status(201).json({
    success: true,
    message: "Pizza created successfully",
    data: {
      ...populated.toObject(),
      stock: numericStock,
    },
  })
})

// PUT /api/pizzas/:id
exports.update = asyncHandler(async (req, res) => {
  const allowedFields = [
    "name",
    "description",
    "image",
    "category",
    "price",
    "isAvailable",
  ]

  const updates = {}

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field]
    }
  }

  if (updates.name !== undefined) {
    if (typeof updates.name !== "string" || !updates.name.trim()) {
      throw new AppError("Pizza name is required", 400)
    }
    updates.name = updates.name.trim()
  }

  if (updates.price !== undefined) {
    updates.price = Number(updates.price)
    if (!Number.isFinite(updates.price) || updates.price < 0) {
      throw new AppError("Invalid pizza price", 400)
    }
  }

  if (updates.category && !(await Category.exists({ _id: updates.category }))) {
    throw new AppError("Category not found", 404)
  }

  if (
    updates.isAvailable !== undefined &&
    typeof updates.isAvailable !== "boolean"
  ) {
    throw new AppError("Invalid availability value", 400)
  }

  const pizza = await Pizza.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate("category", "name")

  if (!pizza) throw new AppError("Pizza not found", 404)

  if (req.body.stock !== undefined) {
    const numericStock = Number(req.body.stock)

    if (!Number.isInteger(numericStock) || numericStock < 0) {
      throw new AppError("Stock must be a non-negative whole number", 400)
    }

    await Inventory.findOneAndUpdate(
      { pizza: pizza._id },
      { $set: { stock: numericStock } },
      { new: true, upsert: true, runValidators: true },
    )
  }

  const inventory = await Inventory.findOne({ pizza: pizza._id })

  res.json({
    success: true,
    message: "Pizza updated successfully",
    data: {
      ...pizza.toObject(),
      stock: inventory?.stock ?? 0,
    },
  })
})

// DELETE /api/pizzas/:id
exports.remove = asyncHandler(async (req, res) => {
  const pizza = await Pizza.findByIdAndDelete(req.params.id)

  if (!pizza) throw new AppError("Pizza not found", 404)

  await Inventory.deleteOne({ pizza: pizza._id })

  res.json({
    success: true,
    message: "Pizza deleted successfully",
  })
})
