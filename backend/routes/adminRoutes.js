
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

router.use(
    authMiddleware("admin"),
    adminMiddleware
);

router.get("/dashboard", (req, res) => {
    return res.json({
        status: true,
        message: "Admin dashboard access granted."
    });
});

module.exports = router;
