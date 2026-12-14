const router = require("express").Router()
const { body, param } = require("express-validator")

const orderController = require("../controllers/orderController")
const Order = require("../models/Order")
const { protect, authorize } = require("../middleware/auth")
const validate = require("../middleware/validate")

const orderId = param("id").isMongoId().withMessage("Invalid order ID")

// All order routes require authentication.
router.use(protect)

// CREATE ORDER
router.post(
  "/",
  [
    body("items").isArray({ min: 1 }).withMessage("Cart is empty"),

    body("items.*.pizza").isMongoId().withMessage("Invalid pizza in cart"),

    body("items.*.quantity")
      .isInt({ min: 1, max: 20 })
      .withMessage("Quantity must be between 1 and 20"),

    body("deliveryAddress")
      .trim()
      .notEmpty()
      .withMessage("Delivery address is required")
      .isLength({ max: 500 })
      .withMessage("Delivery address is too long"),

    body("phone")
      .trim()
      .matches(/^[0-9+\-\s]{7,15}$/)
      .withMessage("Valid phone number is required"),

    body("paymentMethod")
      .isIn(["razorpay", "cod"])
      .withMessage("Invalid payment method"),

    body("notes")
      .optional()
      .trim()
      .isLength({ max: 300 })
      .withMessage("Notes cannot exceed 300 characters"),
  ],
  validate,
  orderController.create,
)

// CUSTOMER ORDER HISTORY
router.get("/my", orderController.myOrders)

// ADMIN ORDER LIST
router.get("/", authorize("admin"), orderController.listAll)

// GET SINGLE ORDER
router.get("/:id", [orderId], validate, orderController.getOne)

// UPDATE ORDER STATUS
router.patch(
  "/:id/status",
  authorize("admin"),
  [
    orderId,
    body("status").isIn(Order.STATUSES).withMessage("Invalid order status"),
  ],
  validate,
  orderController.updateStatus,
)

// CUSTOMER CANCEL ORDER
router.patch("/:id/cancel", [orderId], validate, orderController.cancelMine)

module.exports = router
