const router = require("express").Router()

const adminController = require("../controllers/adminController")
const { protect, authorize } = require("../middleware/auth")

router.get("/stats", protect, authorize("admin"), adminController.stats)

module.exports = router
