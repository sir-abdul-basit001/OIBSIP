const Category = require("../models/Category")
const Pizza = require("../models/Pizza")
const AppError = require("../utils/AppError")
const asyncHandler = require("../utils/asyncHandler")

// GET /api/categories
exports.list = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 }).lean()

  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories,
  })
})

// POST /api/categories
exports.create = asyncHandler(async (req, res) => {
  const { name, description = "" } = req.body

  if (typeof name !== "string" || !name.trim()) {
    throw new AppError("Category name is required", 400)
  }

  const trimmedName = name.trim()

  if (trimmedName.length > 40) {
    throw new AppError("Category name cannot exceed 40 characters", 400)
  }

  const existingCategory = await Category.findOne({
    name: {
      $regex: `^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      $options: "i",
    },
  })

  if (existingCategory) {
    throw new AppError("A category with this name already exists", 409)
  }

  const category = await Category.create({
    name: trimmedName,
    description: typeof description === "string" ? description.trim() : "",
  })

  res.status(201).json({
    success: true,
    message: "Category created successfully",
    data: category,
  })
})

// PUT /api/categories/:id
exports.update = asyncHandler(async (req, res) => {
  const { name, description } = req.body
  const updates = {}

  if (name !== undefined) {
    if (typeof name !== "string" || !name.trim()) {
      throw new AppError("Category name cannot be empty", 400)
    }

    if (name.trim().length > 40) {
      throw new AppError("Category name cannot exceed 40 characters", 400)
    }

    const existingCategory = await Category.findOne({
      name: {
        $regex: `^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      },
      _id: { $ne: req.params.id },
    })

    if (existingCategory) {
      throw new AppError("A category with this name already exists", 409)
    }

    updates.name = name.trim()
  }

  if (description !== undefined) {
    if (typeof description !== "string") {
      throw new AppError("Description must be text", 400)
    }

    updates.description = description.trim()
  }

  const category = await Category.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  })

  if (!category) {
    throw new AppError("Category not found", 404)
  }

  res.status(200).json({
    success: true,
    message: "Category updated successfully",
    data: category,
  })
})

// DELETE /api/categories/:id
exports.remove = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id)

  if (!category) {
    throw new AppError("Category not found", 404)
  }

  const pizzasUsingCategory = await Pizza.countDocuments({
    category: category._id,
  })

  if (pizzasUsingCategory > 0) {
    throw new AppError(
      `Cannot delete this category because ${pizzasUsingCategory} pizza(s) use it`,
      400,
    )
  }

  await Category.findByIdAndDelete(category._id)

  res.status(200).json({
    success: true,
    message: "Category deleted successfully",
  })
})
