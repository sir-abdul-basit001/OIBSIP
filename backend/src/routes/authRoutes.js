const router = require("express").Router()
const { body } = require("express-validator")
const c = require("../controllers/authController")
const { protect } = require("../middleware/auth")
const validate = require("../middleware/validate")

const email = body("email")
  .isEmail()
  .withMessage("Valid email is required")
  .normalizeEmail({
    gmail_remove_dots: false,
    gmail_remove_subaddress: false,
    gmail_convert_googlemaildotcom: false,
  })
const password = body("password")
  .isLength({ min: 8 })
  .withMessage("Password must be at least 8 characters")

router.post(
  "/register",
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required")
      .isLength({ max: 60 }),
    email,
    password,
    body("phone").optional().trim(),
    body("address").optional().trim(),
  ],
  validate,
  c.register,
)
router.post(
  "/login",
  [email, body("password").notEmpty().withMessage("Password is required")],
  validate,
  c.login,
)
router.get("/me", protect, c.getMe)
router.put(
  "/me",
  protect,
  [
    body("name")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Name cannot be empty"),
    body("phone").optional().trim(),
    body("address").optional().trim(),
    body("newPassword")
      .optional()
      .isLength({ min: 8 })
      .withMessage("New password must be at least 8 characters"),
  ],
  validate,
  c.updateMe,
)

module.exports = router
