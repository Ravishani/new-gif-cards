
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const mongoose = require("mongoose");

const getProductImage = (product) => {
    const image = product.images?.[0];

    if (typeof image === "string") return image;

    return image?.url ||
        image?.image ||
        product.brand_logo?.url ||
        product.brand_logo ||
        null;
};

const normalizePurchaseType = (value) => {
    const type = String(value || "personal").trim().toLowerCase();

    if (["self", "personal", "myself"].includes(type)) {
        return "personal";
    }

    if (["gift", "for-gift"].includes(type)) {
        return "gift";
    }

    return null;
};

const normalizeGiftDetails = (details, purchaseType) => {
    if (purchaseType !== "gift") return null;

    return {
        recipient: String(details?.recipient || "").trim(),
        email: String(details?.email || "").trim().toLowerCase(),
        message: String(details?.message || "").trim().slice(0, 250)
    };
};

const getSelectedDenomination = (product, denomination, requestedPrice) => {
    const options = product.related_product_options || [];

    if (options.length > 0) {
        const selected = options.find(option => {
            const value = String(
                option.denomination ??
                option.value ??
                option.name ??
                option.title ??
                option.price ??
                option.amount ??
                ""
            );

            return value === String(denomination);
        });

        if (!selected) {
            return { error: "Selected denomination is not available." };
        }

        const price = Number(
            selected.price ??
            selected.amount ??
            selected.value ??
            selected.denomination
        );

        if (!Number.isFinite(price) || price <= 0) {
            return { error: "Invalid denomination price." };
        }

        return {
            denomination: String(denomination),
            price
        };
    }

    const price = Number(requestedPrice ?? product.price ?? product.min_price);
    const min = Number(product.min_price ?? product.price);
    const max = Number(product.max_price ?? product.price);

    if (
        !Number.isFinite(price) ||
        price <= 0 ||
        price < min ||
        price > max
    ) {
        return { error: "Invalid gift card amount." };
    }

    return {
        denomination: String(denomination || price),
        price
    };
};

const getCartData = (cart) => {
    const items = cart?.items || [];

    return {
        items,
        itemCount: items.reduce(
            (total, item) => total + Number(item.quantity || 0),
            0
        ),
        subtotal: items.reduce(
            (total, item) =>
                total + Number(item.price || 0) * Number(item.quantity || 0),
            0
        ),
        currency_code: items[0]?.currency_code || "INR",
        currency_symbol: items[0]?.currency_symbol || "₹"
    };
};

// Add To Cart
const addToCart = async (req, res) => {
    try {
        const userId = req.user.id;

        const {
            productId,
            quantity = 1,
            denomination = "",
            price,
            purchase_type = "personal",
            variant = "",
            gift_details = null
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const qty = Number(quantity);

        if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
            return res.status(422).json({
                success: false,
                message: "Quantity must be between 1 and 10."
            });
        }

        const purchaseType = normalizePurchaseType(purchase_type);

        if (!purchaseType) {
            return res.status(422).json({
                success: false,
                message: "Invalid purchase type."
            });
        }

        const giftDetails = normalizeGiftDetails(
            gift_details,
            purchaseType
        );

        if (purchaseType === "gift") {
            if (
                !giftDetails.email ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(giftDetails.email)
            ) {
                return res.status(422).json({
                    success: false,
                    message: "Please enter a valid recipient email."
                });
            }
        }

        const product = await Product.findById(productId).lean();

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Gift card product not found."
            });
        }

        const selected = getSelectedDenomination(
            product,
            denomination,
            price
        );

        if (selected.error) {
            return res.status(422).json({
                success: false,
                message: selected.error
            });
        }

        let cart = await Cart.findOne({ user_id: userId });

        if (!cart) {
            cart = new Cart({
                user_id: userId,
                items: []
            });
        }

        const existingItem = cart.items.find(item =>
            item.product.toString() === product._id.toString() &&
            item.denomination === selected.denomination &&
            item.price === selected.price &&
            item.purchase_type === purchaseType &&
            item.variant === variant &&
            (
                purchaseType !== "gift" ||
                item.gift_details?.email === giftDetails.email
            )
        );

        if (existingItem) {
            if (existingItem.quantity + qty > 10) {
                return res.status(422).json({
                    success: false,
                    message: "Maximum quantity allowed is 10."
                });
            }

            existingItem.quantity += qty;

            if (purchaseType === "gift") {
                existingItem.gift_details = giftDetails;
            }
        } else {
            cart.items.push({
                product: product._id,
                sku: product.sku,
                name: product.name,
                denomination: selected.denomination,
                price: selected.price,
                quantity: qty,
                currency_code: product.currency_code || "INR",
                currency_symbol: product.currency_symbol || "₹",
                image: getProductImage(product),
                purchase_type: purchaseType,
                variant,
                gift_details: giftDetails
            });
        }

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Gift card added to cart successfully.",
            data: getCartData(cart)
        });

    } catch (error) {
        console.error("Add To Cart Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Cart
const getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user_id: req.user.id
        }).lean();

        return res.status(200).json({
            success: true,
            message: "Cart fetched successfully.",
            data: getCartData(cart)
        });

    } catch (error) {
        console.error("Get Cart Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Cart Item
const updateCartItem = async (req, res) => {
    try {
        const { itemId } = req.params;

        const cart = await Cart.findOne({
            user_id: req.user.id
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found."
            });
        }

        const item = cart.items.id(itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found."
            });
        }

        const { quantity, denomination, price } = req.body;

        if (quantity !== undefined) {
            const qty = Number(quantity);

            if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
                return res.status(422).json({
                    success: false,
                    message: "Quantity must be between 1 and 10."
                });
            }

            item.quantity = qty;
        }

        if (denomination !== undefined || price !== undefined) {
            const product = await Product.findById(item.product).lean();

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found."
                });
            }

            const selected = getSelectedDenomination(
                product,
                denomination ?? item.denomination,
                price ?? item.price
            );

            if (selected.error) {
                return res.status(422).json({
                    success: false,
                    message: selected.error
                });
            }

            item.denomination = selected.denomination;
            item.price = selected.price;
        }

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Cart updated successfully.",
            data: getCartData(cart)
        });

    } catch (error) {
        console.error("Update Cart Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Remove Cart Item
const removeCartItem = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user_id: req.user.id
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found."
            });
        }

        const item = cart.items.id(req.params.itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found."
            });
        }

        item.deleteOne();

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Cart item removed successfully.",
            data: getCartData(cart)
        });

    } catch (error) {
        console.error("Remove Cart Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Clear Cart
const clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOneAndUpdate(
            { user_id: req.user.id },
            { $set: { items: [] } },
            { new: true }
        );

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully.",
            data: getCartData(cart)
        });

    } catch (error) {
        console.error("Clear Cart Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    addToCart,
    getCart,
    updateCartItem,
    removeCartItem,
    clearCart
};
