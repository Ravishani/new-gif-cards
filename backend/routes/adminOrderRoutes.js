const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const orderController = require("../controllers/orderController");

router.get(
    "/",
    authMiddleware("admin"),
    orderController.adminIndex
);

router.get(
    "/:id",
    authMiddleware("admin"),
    orderController.adminShow
);
router.post(
    "/:id/check-status",
    authMiddleware("admin"),
    orderController.adminCheckStatus
);

module.exports = router;