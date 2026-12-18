
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const orderController = require("../controllers/orderController");

router.post("/store", authMiddleware("user"), orderController.store);
router.post("/success", authMiddleware("user"), orderController.success);

router.get("/", authMiddleware("admin", "user"), orderController.index);
router.get("/:id", authMiddleware("admin", "user"), orderController.show);

module.exports = router;
