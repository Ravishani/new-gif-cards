
const User = require("../models/User");
const jwt = require("jsonwebtoken");

const generateToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            role: user.role,
            tokenVersion: user.tokenVersion
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d",
            audience: "admin"
        }
    );
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(422).json({
                status: false,
                msg: "Email and password are required."
            });
        }

        const admin = await User.findOne({
            email: email.toLowerCase().trim(),
            role: "admin"
        }).select("+password");

        if (!admin || !(await admin.comparePassword(password))) {
            return res.status(401).json({
                status: false,
                msg: "Invalid admin credentials."
            });
        }

        if (admin.status !== 1) {
            return res.status(403).json({
                status: false,
                msg: "Your admin account is inactive."
            });
        }

        admin.lastLogin = new Date();
        await admin.save();

        const token = generateToken(admin);

        return res.status(200).json({
            status: true,
            msg: "Admin login successful.",
            token,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                mobile: admin.mobile,
                role: admin.role
            }
        });

    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Admin login failed."
        });
    }
};

exports.profile = async (req, res) => {
    return res.status(200).json({
        status: true,
        msg: "Admin profile fetched successfully.",
        admin: req.user
    });
};

exports.logout = async (req, res) => {
    try {
        await User.updateOne(
            { _id: req.user._id },
            { $inc: { tokenVersion: 1 } }
        );

        return res.status(200).json({
            status: true,
            msg: "Admin logout successful."
        });

    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Admin logout failed."
        });
    }
};
