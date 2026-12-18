
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
    {
        order_id: {
            type: String,
            required: true,
            unique: true,
            index: true
        },

        user_id: {
            type: String,
            required: true,
            index: true
        },

        customer_id: {
            type: String,
            default: null
        },

        product_ids: {
            type: [String],
            default: []
        },

        items: {
            type: [mongoose.Schema.Types.Mixed],
            required: true,
            validate: {
                validator: items => Array.isArray(items) && items.length > 0,
                message: "At least one item is required."
            }
        },

        subtotal: {
            type: Number,
            required: true,
            min: 0
        },

        discount: {
            type: Number,
            default: 0,
            min: 0
        },

        total: {
            type: Number,
            required: true,
            min: 0
        },

        currency: {
            type: String,
            default: "INR",
            uppercase: true
        },

        coupon: {
            type: String,
            default: null
        },

        coupon_details: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },

        payment_method: {
            type: String,
            enum: ["card", "upi", "netbanking", "wallet", "razorpay"],
            default: "razorpay",
            required: true
        },

        payment_status: {
            type: String,
            enum: ["PENDING", "PAID", "FAILED", "REFUNDED"],
            default: "PENDING",
            index: true
        },

        status: {
            type: String,
            enum: [
                "PENDING",
                "PAID",
                "FAILED",
                "PROCESSING",
                "COMPLETED",
                "CANCELLED"
            ],
            default: "PENDING",
            index: true
        },

        checkout_mode: {
            type: String,
            enum: ["cart", "single"],
            default: "cart"
        },

        woohoo_request_payload: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },

        woohoo_response: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },

        woohoo_status: {
            type: String,
            enum: ["PENDING", "SUCCESS", "FAILED", "PROCESSING"],
            default: "PENDING",
            index: true
        },

        woohoo_error: {
            type: String,
            default: null
        },

        razorpay_order_id: {
            type: String,
            default: null,
            index: true
        },

        razorpay_payment_id: {
            type: String,
            default: null,
            index: true
        },

        razorpay_signature: {
            type: String,
            default: null
        },

        razorpay_amount: {
            type: Number,
            default: 0,
            min: 0
        },

        razorpay_currency: {
            type: String,
            default: "INR",
            uppercase: true
        },

        razorpay_response: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },

        razorpay_error: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

module.exports = mongoose.model("Order", orderSchema);
