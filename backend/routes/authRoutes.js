
const express = require("express");
const router = express.Router();

const {
    register,
    login,
    profile,
    logout
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

router.post("/register", register);

router.post("/login", login);

router.get(
    "/profile",
    authMiddleware("admin", "user", "customer"),
    profile
);

router.post(
    "/logout",
    authMiddleware("admin", "user", "customer"),
    logout
);

module.exports = router;
