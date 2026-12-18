const mongoose = require("mongoose");

const CartItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    sku: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    denomination: {
        type: String,
        default: ""
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        default: 1,
        min: 1,
        max: 10
    },
    currency_code: String,
    currency_symbol: String,
    image: String,
    purchase_type: {
        type: String,
        enum: ["personal", "gift"],
        default: "personal"
    },
    variant: {
        type: String,
        default: ""
    }
}, {
    timestamps: true
});

const CartSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
        index: true
    },
    items: {
        type: [CartItemSchema],
        default: []
    }
}, {
    timestamps: true
});

module.exports = mongoose.models.Cart ||
    mongoose.model("Cart", CartSchema);