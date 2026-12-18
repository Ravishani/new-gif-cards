
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
const connectDB = require("./config/database");

const app = express();

const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const adminOrderRoutes = require("./routes/adminOrderRoutes");
const couponRoutes = require("./routes/couponRoutes");
const woohooRoutes = require("./routes/woohooRoutes");

const PORT = process.env.PORT || 5000;

// CORS Configuration
const allowedOrigins = [
    process.env.CLIENT_URL,
    "http://localhost:3000",
    "http://127.0.0.1:3000"
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
        "Content-Type",
        "Authorization",
        "Accept"
    ]
}));

// Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie Parser
app.use(cookieParser());

// Uploaded Images
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

app.use("/api/products", productRoutes);
app.use("/api/woohoo/products", productRoutes);

app.use("/api/categories", categoryRoutes);
app.use("/api/admin/orders", adminOrderRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/woohoo", woohooRoutes);
// Health Check
app.get("/", (req, res) => {
    return res.status(200).json({
        status: true,
        message: "Gift Card API is running successfully."
    });
});

// 404 Handler
app.use((req, res) => {
    return res.status(404).json({
        status: false,
        message: "API route not found."
    });
});

// Global Error Handler
app.use((error, req, res, next) => {
    console.error("Server Error:", error);

    if (res.headersSent) {
        return next(error);
    }

    return res.status(error.status || 500).json({
        status: false,
        message: error.message || "Internal server error."
    });
});

// Start Server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`Allowed frontend origins: ${allowedOrigins.join(", ")}`);
            console.log(`Product uploads: http://localhost:${PORT}/uploads/products`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
