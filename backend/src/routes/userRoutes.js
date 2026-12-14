const router = require("express").Router()
const { body, param } = require("express-validator")
const c = require("../controllers/userController")
const { protect, authorize } = require("../middleware/auth")
const validate = require("../middleware/validate")

const id = param("id").isMongoId().withMessage("Invalid user ID")

router.use(protect, authorize("admin"))
router.get("/", c.list)
router.patch(
  "/:id/role",
  [
    id,
    body("role")
      .isIn(["customer", "admin"])
      .withMessage("Role must be customer or admin"),
  ],
  validate,
  c.updateRole,
)
router.delete("/:id", [id], validate, c.remove)

module.exports = router
