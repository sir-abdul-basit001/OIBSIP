const router = require("express").Router()
const { body, param } = require("express-validator")

const c = require("../controllers/categoryController")
const { protect, authorize } = require("../middleware/auth")
const validate = require("../middleware/validate")

const id = param("id").isMongoId().withMessage("Invalid category ID")

router.get("/", c.list)

router.post(
  "/",
  protect,
  authorize("admin"),
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Category name is required")
      .isLength({ max: 40 })
      .withMessage("Category name cannot exceed 40 characters"),

    body("description")
      .optional()
      .isString()
      .withMessage("Description must be text"),
  ],
  validate,
  c.create,
)

router.put(
  "/:id",
  protect,
  authorize("admin"),
  [
    id,

    body("name")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Category name cannot be empty")
      .isLength({ max: 40 })
      .withMessage("Category name cannot exceed 40 characters"),

    body("description")
      .optional()
      .isString()
      .withMessage("Description must be text"),
  ],
  validate,
  c.update,
)

router.delete("/:id", protect, authorize("admin"), [id], validate, c.remove)

module.exports = router
