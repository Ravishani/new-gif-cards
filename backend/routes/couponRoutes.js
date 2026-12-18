
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const couponController = require("../controllers/couponController");

// Public API - Product page par active coupons get karne ke liye
router.get("/public", couponController.publicCoupons);


// Admin Coupon CRUD
router.post(
    "/",
    authMiddleware("admin"),
    couponController.store
);

router.get(
    "/",
    authMiddleware("admin"),
    couponController.index
);

router.get(
    "/:id",
    authMiddleware("admin"),
    couponController.show
);

router.put(
    "/:id",
    authMiddleware("admin"),
    couponController.update
);

router.delete(
    "/:id",
    authMiddleware("admin"),
    couponController.destroy
);

router.patch(
    "/:id/status",
    authMiddleware("admin"),
    couponController.changeStatus
);

module.exports = router;
