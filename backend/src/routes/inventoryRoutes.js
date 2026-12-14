const router = require("express").Router()
const { body, param } = require("express-validator")
const c = require("../controllers/inventoryController")
const { protect, authorize } = require("../middleware/auth")
const validate = require("../middleware/validate")

router.use(protect, authorize("admin"))
router.get("/", c.list)
router.put(
  "/:pizzaId",
  [
    param("pizzaId").isMongoId().withMessage("Invalid pizza ID"),
    body("stock")
      .optional()
      .isInt({ min: 0 })
      .withMessage("Stock must be 0 or more"),
    body("lowStockLimit")
      .optional()
      .isInt({ min: 0 })
      .withMessage("Low stock limit must be 0 or more"),
  ],
  validate,
  c.update,
)

module.exports = router
