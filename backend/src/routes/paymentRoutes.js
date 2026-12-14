const router = require("express").Router()
const { body } = require("express-validator")
const c = require("../controllers/paymentController")
const { protect } = require("../middleware/auth")
const validate = require("../middleware/validate")

router.use(protect)

router.post(
  "/create",
  [body("orderId").isMongoId().withMessage("Valid orderId is required")],
  validate,
  c.createPayment,
)

router.post(
  "/verify",
  [
    body("orderId").isMongoId().withMessage("Valid orderId is required"),
    body("razorpay_order_id")
      .isString()
      .notEmpty()
      .withMessage("Valid Razorpay order ID is required"),
    body("razorpay_payment_id")
      .isString()
      .notEmpty()
      .withMessage("Valid Razorpay payment ID is required"),
    body("razorpay_signature")
      .isString()
      .notEmpty()
      .withMessage("Valid Razorpay signature is required"),
  ],
  validate,
  c.verifyPayment,
)

module.exports = router
