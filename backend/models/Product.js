
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        sku: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        name: {
            type: String,
            required: true,
            trim: true,
            index: true
        },
        categoryIds: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Category",
            },
        ],
        url: {
            type: String,
            default: null,
            index: true
        },
        currency_code: {
            type: String,
            maxlength: 10,
            default: null,
            index: true
        },
        currency_symbol: {
            type: String,
            maxlength: 10,
            default: null
        },
        currency_numeric_code: {
            type: String,
            maxlength: 10,
            default: null
        },
        min_price: {
            type: Number,
            default: null
        },
        max_price: {
            type: Number,
            default: null
        },
        offer_short_desc: {
            type: String,
            default: null
        },
        couponcode_desc: {
            type: String,
            default: null
        },
        related_product_options: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },
        price: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },
        discounts: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },
        images: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },
        travel_pass: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },
        campaigns: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },
        corporate_discounts: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },
        brand_logo: {
            type: String,
            maxlength: 2048,
            default: null
        },
        emi_applicable: {
            type: Boolean,
            default: false
        },
        emi_applicable_message: {
            type: String,
            default: null
        },
        denomination_identifier: {
            type: String,
            default: null
        },
        position: {
            type: Number,
            default: 0,
            index: true
        },
        provider_created_at: {
            type: Date,
            default: null
        },
        provider_updated_at: {
            type: Date,
            default: null
        },
        raw_payload: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },
        status: {
            type: String,
            enum: ["new", "active", "inactive"],
            default: "new"
        },
    },
    {
        timestamps: true,
        collection: "products"
    }
);

module.exports = mongoose.model("Product", productSchema);
