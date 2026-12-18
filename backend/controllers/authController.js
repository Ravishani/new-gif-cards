
const User = require("../models/User");
const jwt = require("jsonwebtoken");

const COOKIE_NAME = "tranzift_token";

const generateToken = (user, audience, rememberMe = false) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing in environment variables.");
    }

    return jwt.sign(
        {
            id: user._id.toString(),
            role: user.role,
            tokenVersion: user.tokenVersion ?? 0
        },
        process.env.JWT_SECRET,
        {
            expiresIn: rememberMe
                ? "30d"
                : process.env.JWT_EXPIRES_IN || "1d",
            audience
        }
    );
};

const getCookieOptions = (rememberMe = false) => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: rememberMe
        ? 30 * 24 * 60 * 60 * 1000
        : 24 * 60 * 60 * 1000
});

const setAuthCookie = (res, token, rememberMe = false) => {
    res.cookie(
        COOKIE_NAME,
        token,
        getCookieOptions(rememberMe)
    );
};

const clearAuthCookie = (res) => {
    res.clearCookie(COOKIE_NAME, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });
};

const getUserResponse = (user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    mobile: user.mobile,
    role: user.role === "admin" ? "admin" : "customer"
});

exports.register = async (req, res) => {
    try {
        const { name, email, mobile, password } = req.body;

        if (!name || !email || !password) {
            return res.status(422).json({
                status: false,
                message: "Name, email and password are required."
            });
        }

        if (String(password).length < 8) {
            return res.status(422).json({
                status: false,
                message: "Password must be at least 8 characters."
            });
        }

        const normalizedEmail = String(email).toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                status: false,
                message: "Email already registered."
            });
        }

        const user = await User.create({
            name: String(name).trim(),
            email: normalizedEmail,
            mobile: mobile ? String(mobile).trim() : null,
            password,
            role: "user",
            status: 1,
            tokenVersion: 0
        });

        const token = generateToken(user, "customer");

        setAuthCookie(res, token, false);

        return res.status(201).json({
            status: true,
            message: "Registration successful.",
            user: getUserResponse(user),
            redirect: "/"
        });

    } catch (error) {
        console.error("Registration Error:", error);

        return res.status(500).json({
            status: false,
            message: "Registration failed."
        });
    }
};

exports.login = async (req, res) => {
    try {
        const {
            email,
            password,
            remember_me = false
        } = req.body;

        if (!email || !password) {
            return res.status(422).json({
                status: false,
                message: "Email and password are required."
            });
        }

        const normalizedEmail = String(email).toLowerCase().trim();

        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                status: false,
                message: "Invalid email or password."
            });
        }

        if (!["admin", "user", "customer"].includes(user.role)) {
            return res.status(403).json({
                status: false,
                message: "You are not authorized to login."
            });
        }

        if (user.status !== 1) {
            return res.status(403).json({
                status: false,
                message: "Your account is inactive."
            });
        }

        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({
                status: false,
                message: "Invalid email or password."
            });
        }

        user.lastLogin = new Date();
        await user.save();

        const isAdmin = user.role === "admin";

        const audience = isAdmin ? "admin" : "customer";

        const rememberMe =
            remember_me === true ||
            remember_me === "true";

        const token = generateToken(
            user,
            audience,
            rememberMe
        );

        setAuthCookie(res, token, rememberMe);

        return res.status(200).json({
            status: true,
            message: "Login successful.",

            token,
            access_token: token,

            user: getUserResponse(user),

            redirect: isAdmin
                ? "/admin/dashboard"
                : "/"
        });

    } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
            status: false,
            message: "Something went wrong during login."
        });
    }
};

exports.profile = async (req, res) => {
    try {
        return res.status(200).json({
            status: true,
            message: "Profile fetched successfully.",
            user: req.user
        });

    } catch (error) {
        console.error("Profile Error:", error);

        return res.status(500).json({
            status: false,
            message: "Unable to fetch profile."
        });
    }
};

exports.logout = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await User.updateOne(
            { _id: userId },
            { $inc: { tokenVersion: 1 } }
        );

        clearAuthCookie(res);

        if (!result.matchedCount) {
            return res.status(404).json({
                status: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            status: true,
            message: "Logout successful."
        });

    } catch (error) {
        console.error("Logout Error:", error);

        return res.status(500).json({
            status: false,
            message: "Logout failed."
        });
    }
};
