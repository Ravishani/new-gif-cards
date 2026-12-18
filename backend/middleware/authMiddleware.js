
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

const authMiddleware = (...allowedRoles) => {
    return async (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;

            const bearerToken = authHeader?.startsWith("Bearer ")
                ? authHeader.slice(7).trim()
                : null;

            const token = bearerToken || req.cookies?.tranzift_token;

            if (!token) {
                return res.status(401).json({
                    status: false,
                    message: "Authentication required."
                });
            }

            if (!process.env.JWT_SECRET) {
                return res.status(500).json({
                    status: false,
                    message: "Authentication configuration error."
                });
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            if (!decoded.id || !mongoose.Types.ObjectId.isValid(decoded.id)) {
                return res.status(401).json({
                    status: false,
                    message: "Invalid authentication token."
                });
            }

            const user = await User.findById(decoded.id);

            if (!user || user.status !== 1) {
                return res.status(401).json({
                    status: false,
                    message: "Invalid or inactive account."
                });
            }

            if (decoded.tokenVersion !== (user.tokenVersion ?? 0)) {
                return res.status(401).json({
                    status: false,
                    message: "Session expired. Please login again."
                });
            }

            const isCustomer = ["user", "customer"].includes(user.role);
            const normalizedRole = isCustomer ? "customer" : user.role;

            if (
                !allowedRoles.includes(user.role) &&
                !allowedRoles.includes(normalizedRole)
            ) {
                return res.status(403).json({
                    status: false,
                    message: "You are not authorized."
                });
            }

            const expectedAudience = user.role === "admin"
                ? "admin"
                : "customer";

            if (decoded.aud !== expectedAudience) {
                return res.status(403).json({
                    status: false,
                    message: "Invalid access permission."
                });
            }

            req.user = {
                id: user._id.toString(),
                _id: user._id,
                name: user.name,
                email: user.email,
                mobile: user.mobile,
                role: normalizedRole,
                originalRole: user.role,
                tokenVersion: user.tokenVersion ?? 0
            };

            return next();

        } catch (error) {
            console.error("AUTH MIDDLEWARE ERROR:", error.message);

            return res.status(401).json({
                status: false,
                message: "Invalid or expired token."
            });
        }
    };
};

module.exports = authMiddleware;
