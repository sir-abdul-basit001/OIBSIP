const router = require("express").Router()
const { body, param } = require("express-validator")

const c = require("../controllers/pizzaController")
const { protect, authorize } = require("../middleware/auth")
const validate = require("../middleware/validate")

const id = param("id").isMongoId().withMessage("Invalid pizza ID")

// Get all pizzas
router.get("/", c.list)

// Get one pizza
router.get("/:id", [id], validate, c.getOne)

// Create pizza
router.post(
  "/",
  protect,
  authorize("admin"),
  [
    body("name").trim().notEmpty().withMessage("Pizza name is required"),
    body("description").optional().isString(),
    body("image").trim().notEmpty().withMessage("Pizza image is required"),
    body("category").isMongoId().withMessage("Valid category is required"),
    body("price").isFloat({ min: 0 }).withMessage("Price must be 0 or more"),
    body("stock")
      .optional()
      .isInt({ min: 0 })
      .withMessage("Stock must be 0 or more"),
    body("isAvailable")
      .optional()
      .isBoolean()
      .withMessage("Invalid availability"),
  ],
  validate,
  c.create,
)

// Update pizza
router.put(
  "/:id",
  protect,
  authorize("admin"),
  [
    id,
    body("name").optional().trim().notEmpty(),
    body("description").optional().isString(),
    body("image").optional().isString(),
    body("category").optional().isMongoId(),
    body("price").optional().isFloat({ min: 0 }),
    body("stock").optional().isInt({ min: 0 }),
    body("isAvailable").optional().isBoolean(),
  ],
  validate,
  c.update,
)

// Delete pizza
router.delete("/:id", protect, authorize("admin"), [id], validate, c.remove)

module.exports = router
