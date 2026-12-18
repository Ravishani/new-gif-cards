
const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: "",
            trim: true
        },

        coupon_code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        product_ids: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        }],

        payment_methods: [{
            type: String,
            enum: [
                "upi",
                "debit_card",
                "credit_card",
                "net_banking",
                "emi",
                "all"
            ],
            required: true
        }],

        discount_type: {
            type: String,
            enum: ["percentage", "fixed"],
            required: true
        },

        discount_value: {
            type: Number,
            required: true,
            min: 0
        },

        max_discount: {
            type: Number,
            default: null,
            min: 0
        },

        min_order_amount: {
            type: Number,
            default: 0,
            min: 0
        },

        start_date: {
            type: Date,
            required: true
        },

        expiry_date: {
            type: Date,
            required: true
        },

        usage_limit: {
            type: Number,
            default: null,
            min: 1
        },

        used_count: {
            type: Number,
            default: 0,
            min: 0
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

couponSchema.index({ coupon_code: 1 }, { unique: true });
couponSchema.index({ product_ids: 1, status: 1 });
couponSchema.index({ start_date: 1, expiry_date: 1 });

module.exports = mongoose.model("Coupon", couponSchema);
