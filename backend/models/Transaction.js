
const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
    {
        transaction_id: {
            type: String,
            required: true,
            unique: true
        },

        order_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: true,
            index: true
        },

        amount: {
            type: Number,
            required: true
        },

        subtotal: {
            type: Number,
            default: 0
        },

        discount: {
            type: Number,
            default: 0
        },

        total: {
            type: Number,
            required: true
        },

        status: {
            type: String,
            enum: ["pending", "success", "failed", "refunded"],
            default: "pending"
        },

        ip_address: {
            type: String,
            default: null
        },

        payment_gateway: {
            type: String,
            default: "razorpay"
        },

        payment_id: {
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

        razorpay_response: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },

        gateway_response: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },

        failure_reason: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

module.exports = mongoose.model("Transaction", transactionSchema);
