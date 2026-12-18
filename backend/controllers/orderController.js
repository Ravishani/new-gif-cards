
const mongoose = require("mongoose");
const crypto = require("crypto");
const axios = require("axios");
const Razorpay = require("razorpay");

const Order = require("../models/Order");
const Transaction = require("../models/Transaction");
const GiftProduct = require("../models/Product");
const Coupon = require("../models/Coupon");
const User = require("../models/User");

class OrderController {
    constructor() {
        this.razorpay = null;

        this.store = this.store.bind(this);
        this.buyNow = this.buyNow.bind(this);
        this.success = this.success.bind(this);
        this.index = this.index.bind(this);
        this.show = this.show.bind(this);
        this.adminIndex = this.adminIndex.bind(this);
        this.adminShow = this.adminShow.bind(this);
        this.adminCheckStatus = this.adminCheckStatus.bind(this);

        this.initializeRazorpay();
    }

    initializeRazorpay() {
        if (
            process.env.RAZORPAY_KEY_ID &&
            process.env.RAZORPAY_KEY_SECRET
        ) {
            this.razorpay = new Razorpay({
                key_id: process.env.RAZORPAY_KEY_ID,
                key_secret: process.env.RAZORPAY_KEY_SECRET
            });
        }
    }

    getProductId(item) {
        return (
            item?.product_id ||
            item?.productId ||
            item?.product?._id ||
            item?._id ||
            null
        );
    }

    getItemAmount(item) {
        return Number(
            item?.amount ??
            item?.denomination ??
            item?.price ??
            item?.gift_amount ??
            0
        );
    }

    roundAmount(value) {
        return Math.round(
            (Number(value) + Number.EPSILON) * 100
        ) / 100;
    }

    async calculateCouponDiscount({
        coupon,
        validatedItems,
        subtotal,
        paymentMethod,
        requestedProductId = null
    }) {
        const couponPaymentMethods = (
            coupon.payment_methods || []
        ).map(method => String(method).trim().toLowerCase());

        const selectedMethod = String(
            paymentMethod || ""
        ).trim().toLowerCase();

        if (
            !couponPaymentMethods.includes("all") &&
            !couponPaymentMethods.includes(selectedMethod)
        ) {
            throw new Error(
                `Coupon ${coupon.coupon_code} is not available for the selected payment method.`
            );
        }

        const currentDate = new Date();

        if (coupon.status !== "active") {
            throw new Error(
                `Coupon ${coupon.coupon_code} is inactive.`
            );
        }

        if (
            coupon.start_date &&
            currentDate < new Date(coupon.start_date)
        ) {
            throw new Error(
                `Coupon ${coupon.coupon_code} is not active yet.`
            );
        }

        if (
            coupon.expiry_date &&
            currentDate > new Date(coupon.expiry_date)
        ) {
            throw new Error(
                `Coupon ${coupon.coupon_code} has expired.`
            );
        }

        if (
            coupon.usage_limit !== null &&
            coupon.usage_limit !== undefined &&
            Number(coupon.used_count || 0) >= Number(coupon.usage_limit)
        ) {
            throw new Error(
                `Coupon ${coupon.coupon_code} usage limit reached.`
            );
        }

        const eligibleProductIds = (
            coupon.product_ids || []
        ).map(productId =>
            String(productId?._id || productId)
        );

        let eligibleItems = validatedItems.filter(item => {
            if (eligibleProductIds.length > 0) {
                return eligibleProductIds.includes(
                    String(item.product_id)
                );
            }

            return true;
        });

        if (requestedProductId) {
            eligibleItems = eligibleItems.filter(
                item =>
                    String(item.product_id) ===
                    String(requestedProductId)
            );
        }

        if (!eligibleItems.length) {
            throw new Error(
                `Coupon ${coupon.coupon_code} is not applicable to the selected products.`
            );
        }

        const eligibleSubtotal = this.roundAmount(
            eligibleItems.reduce(
                (sum, item) => sum + item.line_total,
                0
            )
        );

        const minimumOrderAmount = Number(
            coupon.min_order_amount || 0
        );

        if (eligibleSubtotal < minimumOrderAmount) {
            throw new Error(
                `Minimum order amount for ${coupon.coupon_code} is ₹${minimumOrderAmount}.`
            );
        }

        const discountType = String(
            coupon.discount_type || ""
        ).trim().toLowerCase();

        const discountValue = Number(
            coupon.discount_value || 0
        );

        const maxDiscount =
            coupon.max_discount === null ||
            coupon.max_discount === undefined ||
            coupon.max_discount === ""
                ? null
                : Number(coupon.max_discount);

        if (
            !Number.isFinite(discountValue) ||
            discountValue <= 0
        ) {
            throw new Error(
                `Invalid discount for coupon ${coupon.coupon_code}.`
            );
        }

        let discount = 0;

        if (discountType === "percentage") {
            discount = this.roundAmount(
                eligibleSubtotal * discountValue / 100
            );
        } else if (discountType === "fixed") {
            discount = this.roundAmount(discountValue);
        } else {
            throw new Error(
                `Invalid discount type for coupon ${coupon.coupon_code}.`
            );
        }

        if (
            maxDiscount !== null &&
            Number.isFinite(maxDiscount) &&
            maxDiscount >= 0
        ) {
            discount = Math.min(discount, maxDiscount);
        }

        discount = this.roundAmount(
            Math.min(discount, eligibleSubtotal, subtotal)
        );

        if (discount <= 0) {
            throw new Error(
                `Coupon ${coupon.coupon_code} has no applicable discount.`
            );
        }

        return {
            discount,
            eligible_subtotal: eligibleSubtotal,
            eligible_product_ids: eligibleItems.map(
                item => String(item.product_id)
            ),
            coupon_details: {
                coupon_id: coupon._id,
                coupon_code: coupon.coupon_code,
                title: coupon.title,
                description: coupon.description || "",
                discount_type: discountType,
                discount_value: discountValue,
                max_discount: maxDiscount,
                min_order_amount: minimumOrderAmount,
                payment_methods: coupon.payment_methods || [],
                discount_amount: discount,
                eligible_subtotal: eligibleSubtotal,
                eligible_product_ids: eligibleItems.map(
                    item => String(item.product_id)
                )
            }
        };
    }

    async getCouponForCheckout(req, validatedItems, subtotal) {
        const body = req.body || {};

        let requestedCoupons = Array.isArray(body.applied_coupons)
            ? body.applied_coupons
            : [];

        if (!requestedCoupons.length) {
            const singleCouponCode = String(
                body.coupon_code ||
                body.coupon?.coupon_code ||
                body.coupon_details?.coupon_code ||
                ""
            ).trim().toUpperCase();

            if (singleCouponCode) {
                requestedCoupons = [{
                    coupon_code: singleCouponCode,
                    product_id:
                        body.coupon?.product_id ||
                        body.coupon?.productId ||
                        body.coupon_details?.product_id ||
                        null
                }];
            }
        }

        if (!requestedCoupons.length) {
            return {
                coupon: null,
                discount: 0,
                coupon_details: []
            };
        }

        if (requestedCoupons.length > 50) {
            throw new Error("Maximum 50 coupon entries are allowed.");
        }

        const paymentMethod = String(
            body.selected_payment_method ||
            body.paymentMethod ||
            "all"
        ).trim().toLowerCase();

        const couponDetails = [];
        const appliedCouponKeys = new Set();
        const usedProductIds = new Set();

        let totalDiscount = 0;

        for (const requestedCoupon of requestedCoupons) {
            const couponCode = String(
                requestedCoupon.coupon_code ||
                requestedCoupon.code ||
                ""
            ).trim().toUpperCase();

            if (!couponCode) {
                throw new Error("Invalid coupon code.");
            }

            const coupon = await Coupon.findOne({
                coupon_code: couponCode
            });

            if (!coupon) {
                throw new Error(`Coupon ${couponCode} not found.`);
            }

            const requestedProductId =
                requestedCoupon.product_id ||
                requestedCoupon.productId ||
                null;

            const normalizedProductId = requestedProductId
                ? String(requestedProductId)
                : null;

            if (
                normalizedProductId &&
                !mongoose.Types.ObjectId.isValid(normalizedProductId)
            ) {
                throw new Error(
                    `Invalid product mapping for coupon ${couponCode}.`
                );
            }

            const uniqueKey =
                `${String(coupon._id)}_${normalizedProductId || "ALL"}`;

            if (appliedCouponKeys.has(uniqueKey)) {
                throw new Error(
                    `Coupon ${couponCode} is already applied to this product.`
                );
            }

            appliedCouponKeys.add(uniqueKey);

            const result = await this.calculateCouponDiscount({
                coupon,
                validatedItems,
                subtotal,
                paymentMethod,
                requestedProductId: normalizedProductId
            });

            for (const productId of result.eligible_product_ids) {
                if (usedProductIds.has(productId)) {
                    throw new Error(
                        "Multiple coupons cannot be applied to the same product."
                    );
                }
            }

            for (const productId of result.eligible_product_ids) {
                usedProductIds.add(productId);
            }

            totalDiscount = this.roundAmount(
                totalDiscount + result.discount
            );

            couponDetails.push({
                ...result.coupon_details,
                applied_product_id: normalizedProductId
            });
        }

        totalDiscount = this.roundAmount(
            Math.min(totalDiscount, subtotal)
        );

        return {
            coupon: couponDetails.length === 1
                ? couponDetails[0].coupon_code
                : couponDetails.map(item => item.coupon_code).join(", "),
            discount: totalDiscount,
            coupon_details: couponDetails
        };
    }

    async incrementCouponUsage(order) {
        try {
            const details = Array.isArray(order?.coupon_details)
                ? order.coupon_details
                : order?.coupon_details
                    ? [order.coupon_details]
                    : [];

            if (!details.length) {
                return;
            }

            const usedCouponIds = new Set();

            for (const detail of details) {
                const couponId = detail?.coupon_id;

                if (!couponId) {
                    continue;
                }

                const couponKey = String(couponId);

                if (usedCouponIds.has(couponKey)) {
                    continue;
                }

                usedCouponIds.add(couponKey);

                const filter = {
                    _id: couponId,
                    status: "active"
                };

                const coupon = await Coupon.findById(couponId)
                    .select("usage_limit used_count");

                if (!coupon) {
                    continue;
                }

                if (
                    coupon.usage_limit !== null &&
                    coupon.usage_limit !== undefined
                ) {
                    filter.$expr = {
                        $lt: [
                            { $ifNull: ["$used_count", 0] },
                            Number(coupon.usage_limit)
                        ]
                    };
                }

                await Coupon.findOneAndUpdate(
                    filter,
                    {
                        $inc: {
                            used_count: 1
                        }
                    },
                    {
                        new: true
                    }
                );
            }
        } catch (error) {
            console.error("COUPON USAGE UPDATE ERROR:", error);
        }
    }

    async store(req, res) {
        let order = null;
        let transaction = null;

        try {
            this.initializeRazorpay();

            if (!this.razorpay) {
                return res.status(500).json({
                    success: false,
                    message: "Razorpay configuration is missing."
                });
            }

            const userId = req.user?._id?.toString();

            if (!userId) {
                return res.status(401).json({
                    success: false,
                    message: "Please login before placing an order."
                });
            }

            const {
                product_id,
                email,
                phone,
                price,
                items
            } = req.body;

            const checkoutMode =
                req.body.checkout_mode ||
                req.body.checkout_type;

            const requestedItems =
                Array.isArray(items) && items.length > 0
                    ? items
                    : [{
                        product_id,
                        amount: price,
                        quantity: 1
                    }];

            if (!requestedItems.length) {
                return res.status(422).json({
                    success: false,
                    message: "At least one product is required."
                });
            }

            if (requestedItems.length > 50) {
                return res.status(422).json({
                    success: false,
                    message: "Maximum 50 products are allowed per order."
                });
            }

            const customerEmail = String(
                email || req.user?.email || ""
            ).trim().toLowerCase();

            if (
                !customerEmail ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) ||
                customerEmail.length > 255
            ) {
                return res.status(422).json({
                    success: false,
                    message: "Please enter a valid email address."
                });
            }

            let mobile = String(
                phone || req.user?.mobile || ""
            ).replace(/[^0-9]/g, "");

            if (mobile.length === 10) {
                mobile = "91" + mobile;
            }

            if (mobile.length < 10 || mobile.length > 15) {
                return res.status(422).json({
                    success: false,
                    message: "Please enter a valid mobile number."
                });
            }

            mobile = "+" + mobile;

            const validatedItems = [];
            let subtotal = 0;

            for (const item of requestedItems) {
                const productId = this.getProductId(item);

                if (
                    !productId ||
                    !mongoose.Types.ObjectId.isValid(String(productId))
                ) {
                    return res.status(422).json({
                        success: false,
                        message: "Valid product ID is required.",
                        invalid_product_id: productId || null
                    });
                }

                const quantity = Number(item.quantity || 1);
                const amount = this.getItemAmount(item);

                if (
                    !Number.isInteger(quantity) ||
                    quantity < 1 ||
                    quantity > 10
                ) {
                    return res.status(422).json({
                        success: false,
                        message: "Product quantity must be between 1 and 10."
                    });
                }

                if (
                    !Number.isFinite(amount) ||
                    amount <= 0 ||
                    !Number.isSafeInteger(Math.round(amount * 100))
                ) {
                    return res.status(422).json({
                        success: false,
                        message: "Please select a valid gift card amount."
                    });
                }

                const product = await GiftProduct.findById(productId);

                if (!product) {
                    return res.status(404).json({
                        success: false,
                        message: "Gift product not found.",
                        product_id: String(productId)
                    });
                }

                if (
                    product.status === false ||
                    product.status === 0 ||
                    product.status === "inactive"
                ) {
                    return res.status(422).json({
                        success: false,
                        message: "This gift product is currently unavailable."
                    });
                }

                const minPrice = Number(product.min_price);
                const maxPrice = Number(product.max_price);

                if (
                    !Number.isFinite(minPrice) ||
                    !Number.isFinite(maxPrice) ||
                    amount < minPrice ||
                    amount > maxPrice
                ) {
                    return res.status(422).json({
                        success: false,
                        message: `Please select an amount between ${minPrice || 0} and ${maxPrice || 0}.`,
                        product_id: String(productId)
                    });
                }

                if (
                    !product.sku ||
                    product.currency_numeric_code === undefined ||
                    product.currency_numeric_code === null
                ) {
                    return res.status(422).json({
                        success: false,
                        message: "Product SKU or currency configuration is missing.",
                        product_id: String(productId)
                    });
                }

                const currencyCode = Number(
                    product.currency_numeric_code
                );

                if (!Number.isInteger(currencyCode)) {
                    return res.status(422).json({
                        success: false,
                        message: "Invalid product currency configuration."
                    });
                }

                const lineTotal = this.roundAmount(
                    amount * quantity
                );

                subtotal = this.roundAmount(
                    subtotal + lineTotal
                );

                validatedItems.push({
                    product,
                    product_id: product._id.toString(),
                    product_name:
                        product.product_name ||
                        product.name ||
                        "Gift Card",
                    sku: product.sku,
                    amount,
                    quantity,
                    line_total: lineTotal,
                    currency_numeric_code: currencyCode,
                    purchase_type:
                        item.purchase_type === "gift"
                            ? "gift"
                            : "personal",
                    recipient_email:
                        item.recipient_email ||
                        item.gift_details?.email ||
                        "",
                    recipient_name:
                        item.recipient_name ||
                        item.gift_details?.name ||
                        "",
                    gift_message:
                        item.gift_message ||
                        item.gift_details?.message ||
                        ""
                });
            }

            subtotal = this.roundAmount(subtotal);

            if (
                !Number.isFinite(subtotal) ||
                subtotal <= 0 ||
                !Number.isSafeInteger(Math.round(subtotal * 100))
            ) {
                return res.status(422).json({
                    success: false,
                    message: "Invalid order total."
                });
            }

            let couponResult;

            try {
                couponResult = await this.getCouponForCheckout(
                    req,
                    validatedItems,
                    subtotal
                );
            } catch (couponError) {
                return res.status(422).json({
                    success: false,
                    message: couponError.message
                });
            }

            const discount = this.roundAmount(
                couponResult.discount || 0
            );

            const total = this.roundAmount(
                Math.max(0, subtotal - discount)
            );

            if (total <= 0) {
                return res.status(422).json({
                    success: false,
                    message: "Invalid payment amount."
                });
            }

            const amountPaise = Math.round(total * 100);

            if (!Number.isSafeInteger(amountPaise)) {
                return res.status(422).json({
                    success: false,
                    message: "Payment amount is too large."
                });
            }

            const orderId =
                "TZF" +
                crypto.randomBytes(5).toString("hex").toUpperCase();

            const refno =
                "APIP" +
                crypto.randomBytes(6).toString("hex").toUpperCase();

            const postcode = "110085";

            const woohooProducts = validatedItems.map(item => ({
                sku: item.sku,
                price: item.amount,
                qty: item.quantity,
                currency: item.currency_numeric_code,
                giftMessage: item.gift_message || ""
            }));

            const woohooPayload = {
                address: {
                    firstname: "TRANZIFT Customer",
                    email: customerEmail,
                    telephone: mobile,
                    country: "IN",
                    postcode,
                    billToThis: true
                },
                billing: {
                    firstname: "TRANZIFT Customer",
                    email: customerEmail,
                    telephone: mobile,
                    country: "IN",
                    postcode
                },
                isConsolidated: false,
                payments: [
                    {
                        code: "svc",
                        amount: subtotal,
                        poNumber: refno,
                        poDate: new Date()
                            .toISOString()
                            .slice(0, 19)
                            .replace("T", " "),
                        mode: "ANY"
                    }
                ],
                refno,
                remarks: "TRANZIFT Gift Card Order",
                deliveryMode: "EMAIL",
                egvDeliveryType: "MULTIPLE",
                products: woohooProducts,
                syncOnly: false,
                orderMode: "SELF"
            };

            const orderItems = validatedItems.map(item => ({
                product_id: item.product_id,
                product_name: item.product_name,
                sku: item.sku,
                price: item.amount,
                amount: item.amount,
                denomination: String(item.amount),
                currency: "₹",
                currency_code: "INR",
                quantity: item.quantity,
                line_total: item.line_total,
                purchase_type: item.purchase_type,
                recipient_email: item.recipient_email,
                recipient_name: item.recipient_name,
                gift_message: item.gift_message
            }));

            order = await Order.create({
                order_id: orderId,
                user_id: String(userId),
                customer_id: String(userId),
                product_ids: [
                    ...new Set(
                        validatedItems.map(item => item.product_id)
                    )
                ],
                items: orderItems,
                subtotal,
                discount,
                total,
                currency: "INR",
                coupon: couponResult.coupon,
                coupon_details: couponResult.coupon_details,
                payment_method: "razorpay",
                payment_status: "PENDING",
                status: "PENDING",
                checkout_mode:
                    checkoutMode === "single" ||
                    checkoutMode === "buy_now"
                        ? "single"
                        : "cart",
                woohoo_request_payload: woohooPayload,
                woohoo_status: "PENDING"
            });

            transaction = await Transaction.create({
                transaction_id:
                    "TXN" +
                    crypto.randomBytes(8).toString("hex").toUpperCase(),
                order_id: order._id,
                amount: total,
                subtotal,
                discount,
                total,
                status: "pending",
                ip_address: req.ip,
                payment_gateway: "razorpay"
            });

            const razorpayOrder = await this.razorpay.orders.create({
                amount: amountPaise,
                currency: "INR",
                receipt: orderId,
                notes: {
                    order_id: orderId,
                    user_id: String(userId),
                    subtotal: String(subtotal),
                    discount: String(discount),
                    total: String(total),
                    coupon_code: couponResult.coupon || ""
                }
            });

            if (
                Number(razorpayOrder.amount) !== amountPaise ||
                razorpayOrder.currency !== "INR"
            ) {
                throw new Error(
                    "Razorpay amount does not match the calculated checkout total."
                );
            }

            order.razorpay_order_id = razorpayOrder.id;
            order.razorpay_amount = razorpayOrder.amount;
            order.razorpay_currency = razorpayOrder.currency;

            await order.save();

            transaction.razorpay_order_id = razorpayOrder.id;
            await transaction.save();

            return res.status(201).json({
                success: true,
                message: "Razorpay order created successfully.",
                key: process.env.RAZORPAY_KEY_ID,
                order_id: order.order_id,
                internal_order_id: order._id,
                razorpay_order_id: razorpayOrder.id,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
                transaction_id: transaction.transaction_id,
                subtotal,
                discount,
                total,
                woohoo_amount: subtotal,
                coupon: couponResult.coupon,
                coupon_details: couponResult.coupon_details,
                payment_method: "razorpay",
                customer: {
                    name: req.user?.name || "Customer",
                    email: customerEmail,
                    contact: mobile
                }
            });
        } catch (error) {
            console.error("ORDER STORE ERROR:", error);

            if (order) {
                order.razorpay_error = error.message;
                order.status = "FAILED";
                order.payment_status = "FAILED";

                await order.save().catch(console.error);
            }

            if (transaction) {
                transaction.status = "failed";
                transaction.failure_reason = error.message;

                await transaction.save().catch(console.error);
            }

            return res.status(500).json({
                success: false,
                message: "Unable to create payment order.",
                error:
                    process.env.NODE_ENV === "development"
                        ? error.message
                        : undefined
            });
        }
    }

    async buyNow(req, res) {
        req.body.checkout_mode = "single";
        return this.store(req, res);
    }

    async success(req, res) {
        try {
            this.initializeRazorpay();

            if (!this.razorpay) {
                return res.status(500).json({
                    success: false,
                    message: "Razorpay configuration is missing."
                });
            }

            const {
                razorpay_order_id,
                razorpay_payment_id,
                razorpay_signature
            } = req.body;

            if (
                !razorpay_order_id ||
                !razorpay_payment_id ||
                !razorpay_signature
            ) {
                return res.status(422).json({
                    success: false,
                    message: "Razorpay payment details are incomplete."
                });
            }

            if (!/^[a-fA-F0-9]{64}$/.test(String(razorpay_signature))) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Razorpay payment signature."
                });
            }

            const userId = req.user?._id?.toString();

            if (!userId) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required."
                });
            }

            const order = await Order.findOne({
                razorpay_order_id,
                user_id: String(userId)
            });

            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found."
                });
            }

            if (order.payment_status === "PAID") {
                if (order.razorpay_payment_id !== razorpay_payment_id) {
                    return res.status(409).json({
                        success: false,
                        message: "A different payment is already recorded for this order."
                    });
                }

                let woohooResult = {
                    success: true,
                    status: order.woohoo_status,
                    message: "Payment has already been verified."
                };

                if (
                    ["PENDING", "FAILED"].includes(order.woohoo_status)
                ) {
                    woohooResult = await this.processWoohooOrder(order);
                }

                return res.status(200).json({
                    success: true,
                    message: "Payment has already been verified.",
                    order_id: order.order_id,
                    payment_status: order.payment_status,
                    woohoo_status: woohooResult.status
                });
            }

            if (order.payment_status !== "PENDING") {
                return res.status(409).json({
                    success: false,
                    message: "This order cannot accept payment."
                });
            }

            const expectedSignature = crypto
                .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
                .update(
                    `${razorpay_order_id}|${razorpay_payment_id}`
                )
                .digest("hex");

            const received = Buffer.from(
                String(razorpay_signature),
                "hex"
            );

            const expected = Buffer.from(
                expectedSignature,
                "hex"
            );

            if (
                received.length !== expected.length ||
                !crypto.timingSafeEqual(received, expected)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Razorpay payment signature."
                });
            }

            const payment = await this.razorpay.payments.fetch(
                razorpay_payment_id
            );

            if (payment.order_id !== razorpay_order_id) {
                return res.status(400).json({
                    success: false,
                    message: "Payment does not belong to this order."
                });
            }

            const expectedAmount = Number(
                order.razorpay_amount ||
                Math.round(order.total * 100)
            );

            if (
                Number(payment.amount) !== expectedAmount ||
                payment.currency !== "INR"
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Payment amount or currency mismatch."
                });
            }

            let capturedPayment = payment;

            if (payment.status === "authorized") {
                capturedPayment = await this.razorpay.payments.capture(
                    razorpay_payment_id,
                    expectedAmount,
                    "INR"
                );
            }

            if (capturedPayment.status !== "captured") {
                return res.status(402).json({
                    success: false,
                    message: "Payment is not captured yet.",
                    payment_status: capturedPayment.status
                });
            }

            const lockedOrder = await Order.findOneAndUpdate(
                {
                    _id: order._id,
                    payment_status: "PENDING"
                },
                {
                    $set: {
                        payment_status: "PAID",
                        status: "PROCESSING",
                        payment_method: "razorpay",
                        razorpay_payment_id,
                        razorpay_signature,
                        razorpay_response: capturedPayment,
                        razorpay_error: null,
                        woohoo_status: "PENDING"
                    }
                },
                { new: true }
            );

            if (!lockedOrder) {
                const latestOrder = await Order.findById(order._id);

                if (
                    latestOrder?.razorpay_payment_id !== razorpay_payment_id
                ) {
                    return res.status(409).json({
                        success: false,
                        message: "Order payment has already been processed."
                    });
                }

                return res.status(200).json({
                    success: true,
                    message: "Payment already processed.",
                    order_id: latestOrder.order_id,
                    payment_status: latestOrder.payment_status,
                    woohoo_status: latestOrder.woohoo_status
                });
            }

            const transaction = await Transaction.findOne({
                order_id: order._id,
                razorpay_order_id
            });

            if (transaction) {
                transaction.status = "success";
                transaction.payment_id = razorpay_payment_id;
                transaction.razorpay_payment_id = razorpay_payment_id;
                transaction.razorpay_signature = razorpay_signature;
                transaction.razorpay_response = capturedPayment;
                transaction.gateway_response = capturedPayment;
                transaction.failure_reason = null;

                await transaction.save();
            }

            await this.incrementCouponUsage(lockedOrder);

            const woohooResult = await this.processWoohooOrder(
                lockedOrder
            );

            return res.status(200).json({
                success: true,
                message: woohooResult.success
                    ? "Payment verified and gift card order submitted."
                    : "Payment successful. Gift card order requires processing.",
                order_id: lockedOrder.order_id,
                payment_id: razorpay_payment_id,
                payment_status: "PAID",
                payment_method: "razorpay",
                subtotal: lockedOrder.subtotal,
                discount: lockedOrder.discount,
                total: lockedOrder.total,
                coupon: lockedOrder.coupon,
                coupon_details: lockedOrder.coupon_details,
                woohoo_status: woohooResult.status,
                woohoo_message: woohooResult.message
            });
        } catch (error) {
            console.error("PAYMENT VERIFICATION ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "Payment verification or gift-card processing failed.",
                error:
                    process.env.NODE_ENV === "development"
                        ? error.message
                        : undefined
            });
        }
    }

    async processWoohooOrder(order) {
        try {
            if (
                order.payment_status !== "PAID" ||
                !order.razorpay_payment_id
            ) {
                throw new Error(
                    "Verified payment is required before Woohoo fulfillment."
                );
            }

            if (order.woohoo_status === "SUCCESS") {
                return {
                    success: true,
                    status: "SUCCESS",
                    message: "Woohoo order has already been submitted."
                };
            }

            if (order.woohoo_status === "PROCESSING") {
                return {
                    success: true,
                    status: "PROCESSING",
                    message: "Woohoo order is already processing."
                };
            }

            const settings = this.woohooSettings();

            if (
                !settings.base_url ||
                !settings.client_secret ||
                !settings.order ||
                !settings.client_id ||
                !settings.username ||
                !settings.password ||
                !settings.auth ||
                !settings.token
            ) {
                throw new Error("Woohoo API configuration is missing.");
            }

            const payload = order.woohoo_request_payload;

            if (!payload) {
                throw new Error("Woohoo order payload is missing.");
            }

            if (
                !Array.isArray(payload.products) ||
                !payload.products.length
            ) {
                throw new Error("Woohoo product list is empty.");
            }

            const authResponse = await this.woohooAuthentication(
                settings
            );

            if (!authResponse.success) {
                throw new Error(authResponse.message);
            }

            const token = authResponse.token;

            const validateUrl = this.woohooUrl(
                "rest/v3/orders/validate",
                settings
            );

            const validatePayload = {
                address: payload.address,
                isConsolidated: payload.isConsolidated,
                payments: payload.payments.map(item => ({
                    code: item.code,
                    amount: item.amount,
                    poNumber: item.poNumber,
                    mode: item.mode
                })),
                deliveryMode: payload.deliveryMode,
                orderMode: payload.orderMode,
                refno: payload.refno,
                remarks: "TRANZIFT Gift Card Order Validation",
                syncOnly: false,
                products: payload.products.map(item => ({
                    sku: item.sku,
                    price: item.price,
                    qty: item.qty,
                    currency: item.currency,
                    giftMessage: item.giftMessage || ""
                }))
            };

            const validateResponse = await this.woohooRequest(
                validateUrl,
                validatePayload,
                token,
                settings.client_secret
            );

            const validateData = validateResponse.data;

            if (
                !validateResponse.success ||
                !validateData ||
                String(validateData.code) !== "0"
            ) {
                throw new Error(
                    validateData?.message ||
                    "Woohoo order validation failed."
                );
            }

            const createUrl = this.woohooUrl(
                settings.order,
                settings
            );

            const createResponse = await this.woohooRequest(
                createUrl,
                payload,
                token,
                settings.client_secret
            );

            if (!createResponse.success) {
                throw new Error(
                    createResponse.data?.message ||
                    "Unable to create Woohoo order."
                );
            }

            const responseCode = String(
                createResponse.data?.code ?? ""
            );

            if (responseCode && responseCode !== "0") {
                throw new Error(
                    createResponse.data?.message ||
                    "Woohoo rejected the order."
                );
            }

            const responseStatus = this.getWoohooProviderStatus(
                createResponse.data
            );

            const isProcessing =
                createResponse.status === 202 ||
                ["PROCESSING", "PENDING", "INITIATED", "IN_PROGRESS"].includes(
                    responseStatus
                );

            order.woohoo_response = createResponse.data;
            order.woohoo_error = null;
            order.woohoo_status = isProcessing
                ? "PROCESSING"
                : "SUCCESS";
            order.status = isProcessing
                ? "PROCESSING"
                : "COMPLETED";

            await order.save();

            return {
                success: true,
                status: order.woohoo_status,
                message: isProcessing
                    ? "Woohoo order is processing."
                    : "Gift card order created successfully."
            };
        } catch (error) {
            console.error("WOOHOO AFTER PAYMENT ERROR:", error);

            order.woohoo_status = "FAILED";
            order.woohoo_error = error.message;
            order.status = "PROCESSING";

            await order.save().catch(console.error);

            return {
                success: false,
                status: "FAILED",
                message: error.message
            };
        }
    }

    getWoohooProviderStatus(data) {
        const candidates = [
            data?.status,
            data?.orderStatus,
            data?.order_status,
            data?.data?.status,
            data?.data?.orderStatus,
            data?.data?.order_status,
            data?.data?.order?.status,
            data?.order?.status,
            data?.statusLabel
        ];

        for (const value of candidates) {
            if (value !== undefined && value !== null && String(value).trim()) {
                return String(value).trim().toUpperCase();
            }
        }

        return "";
    }

    async adminCheckStatus(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid order ID."
                });
            }

            const order = await Order.findById(id);

            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found."
                });
            }

            if (order.payment_status !== "PAID") {
                return res.status(400).json({
                    success: false,
                    message: "Order payment is not completed.",
                    payment_status: order.payment_status
                });
            }

            const settings = this.woohooSettings();

            if (
                !settings.base_url ||
                !settings.client_id ||
                !settings.client_secret ||
                !settings.username ||
                !settings.password ||
                !settings.auth ||
                !settings.token
            ) {
                return res.status(500).json({
                    success: false,
                    message: "Woohoo credentials are missing."
                });
            }

            const woohooResponse = order.woohoo_response || {};
            const requestPayload = order.woohoo_request_payload || {};

            const refno =
                woohooResponse.refno ||
                woohooResponse.data?.refno ||
                woohooResponse.data?.order?.refno ||
                woohooResponse.order?.refno ||
                requestPayload.refno;

            if (!refno) {
                return res.status(400).json({
                    success: false,
                    message: "Woohoo reference number not found."
                });
            }

            const authResponse = await this.woohooAuthentication(
                settings
            );

            if (!authResponse?.success || !authResponse?.token) {
                return res.status(401).json({
                    success: false,
                    message:
                        authResponse?.message ||
                        "Woohoo authentication failed."
                });
            }

            const statusEndpoint = (
                settings.status ||
                "rest/v3/order/{refno}/status"
            ).replace(
                "{refno}",
                this.encodeWoohooURIComponent(refno)
            );

            const statusUrl = this.woohooUrl(
                statusEndpoint,
                settings
            );

            const response = await this.woohooGetRequest(
                statusUrl,
                authResponse.token,
                settings.client_secret
            );

            if (!response.success) {
                order.woohoo_error =
                    response.data?.message ||
                    "Woohoo status check failed.";

                await order.save();

                return res.status(response.status || 502).json({
                    success: false,
                    message:
                        response.data?.message ||
                        "Woohoo status check failed.",
                    woohoo_response: response.data
                });
            }

            const providerStatus = this.getWoohooProviderStatus(
                response.data
            );

            if (
                ["COMPLETE", "COMPLETED", "SUCCESS", "FULFILLED"].includes(
                    providerStatus
                )
            ) {
                order.woohoo_status = "SUCCESS";
                order.status = "COMPLETED";
                order.woohoo_error = null;
            } else if (
                [
                    "PROCESSING",
                    "IN_PROGRESS",
                    "IN PROGRESS",
                    "ACCEPTED"
                ].includes(providerStatus)
            ) {
                order.woohoo_status = "PROCESSING";
                order.status = "PROCESSING";
                order.woohoo_error = null;
            } else if (
                ["PENDING", "INITIATED", "QUEUED"].includes(providerStatus)
            ) {
                order.woohoo_status = "PENDING";
                order.status = "PROCESSING";
                order.woohoo_error = null;
            } else if (
                [
                    "FAILED",
                    "FAILURE",
                    "CANCELLED",
                    "CANCELED",
                    "REJECTED",
                    "ERROR"
                ].includes(providerStatus)
            ) {
                order.woohoo_status = "FAILED";
                order.status = "FAILED";
                order.woohoo_error =
                    response.data?.statusLabel ||
                    response.data?.message ||
                    "Woohoo order failed.";
            } else {
                order.woohoo_status = providerStatus || "UNKNOWN";
                order.status = "PROCESSING";
            }

            order.woohoo_response = response.data;

            await order.save();

            return res.status(200).json({
                success: true,
                message: "Woohoo order status fetched successfully.",
                data: {
                    order_id: order.order_id,
                    refno,
                    woohoo_status: order.woohoo_status,
                    provider_status: providerStatus || "UNKNOWN",
                    status: order.status,
                    payment_status: order.payment_status,
                    woohoo_response: response.data
                }
            });
        } catch (error) {
            console.error("ADMIN CHECK WOOHOO STATUS ERROR:", error);

            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    async woohooGetRequest(url, token, clientSecret) {
        try {
            const signatureUrl =
                this.encodeWoohooURIComponent(url);

            const signatureString = "GET&" + signatureUrl;

            const signature = crypto
                .createHmac("sha512", clientSecret)
                .update(signatureString)
                .digest("hex");

            const response = await axios.get(url, {
                timeout: 60000,
                headers: {
                    dateAtClient: new Date().toISOString(),
                    signature,
                    Authorization: `Bearer ${token}`,
                    Accept: "*/*",
                    "Content-Type": "application/json"
                },
                validateStatus: () => true
            });

            console.log("WOOHOO STATUS API RESPONSE:", {
                url,
                status: response.status,
                data: response.data
            });

            return {
                success:
                    response.status >= 200 &&
                    response.status < 300,
                status: response.status,
                data: response.data
            };
        } catch (error) {
            console.error(
                "WOOHOO GET REQUEST ERROR:",
                error.response?.data || error.message
            );

            return {
                success: false,
                status: error.response?.status || 502,
                data: error.response?.data || {
                    message: error.message
                }
            };
        }
    }

    async woohooAuthentication(settings) {
        try {
            const authUrl = this.woohooUrl(
                settings.auth,
                settings
            );

            const tokenUrl = this.woohooUrl(
                settings.token,
                settings
            );

            const authResponse = await axios.post(
                authUrl,
                {
                    clientId: settings.client_id,
                    username: settings.username,
                    password: settings.password
                },
                { timeout: 30000 }
            );

            const authCode =
                authResponse.data?.authorizationCode;

            if (!authCode) {
                throw new Error(
                    "Woohoo authorization code was not received."
                );
            }

            const tokenResponse = await axios.post(
                tokenUrl,
                {
                    clientId: settings.client_id,
                    clientSecret: settings.client_secret,
                    authorizationCode: authCode
                },
                { timeout: 30000 }
            );

            const token = tokenResponse.data?.token;

            if (!token) {
                throw new Error(
                    "Woohoo authentication token was not received."
                );
            }

            return {
                success: true,
                token
            };
        } catch (error) {
            console.error(
                "WOOHOO AUTH ERROR:",
                error.response?.data || error.message
            );

            return {
                success: false,
                message:
                    error.response?.data?.message ||
                    error.message
            };
        }
    }

    async woohooRequest(url, payload, token, clientSecret) {
        try {
            const signatureJson = JSON.stringify(
                this.sortWoohooObject(payload)
            );

            const signatureString =
                "POST&" +
                this.encodeWoohooURIComponent(url) +
                "&" +
                this.encodeWoohooURIComponent(signatureJson);

            const signature = crypto
                .createHmac("sha512", clientSecret)
                .update(signatureString)
                .digest("hex");

            const response = await axios.post(
                url,
                payload,
                {
                    timeout: 60000,
                    headers: {
                        dateAtClient: new Date().toISOString(),
                        signature,
                        Authorization: `Bearer ${token}`,
                        Accept: "*/*",
                        "Content-Type": "application/json"
                    },
                    validateStatus: () => true
                }
            );

            console.log("WOOHOO RESPONSE:", {
                url,
                status: response.status,
                data: response.data
            });

            return {
                success:
                    response.status >= 200 &&
                    response.status < 300,
                status: response.status,
                data: response.data
            };
        } catch (error) {
            console.error(
                "WOOHOO REQUEST ERROR:",
                error.response?.data || error.message
            );

            return {
                success: false,
                status: error.response?.status || 502,
                data: error.response?.data || {
                    message: error.message
                }
            };
        }
    }

    sortWoohooObject(value) {
        if (Array.isArray(value)) {
            return value.map(
                item => this.sortWoohooObject(item)
            );
        }

        if (value !== null && typeof value === "object") {
            const sorted = {};

            Object.keys(value)
                .sort()
                .forEach(key => {
                    sorted[key] = this.sortWoohooObject(value[key]);
                });

            return sorted;
        }

        return value;
    }

    encodeWoohooURIComponent(value) {
        return encodeURIComponent(String(value)).replace(
            /[!'()*]/g,
            char =>
                "%" +
                char.charCodeAt(0)
                    .toString(16)
                    .toUpperCase()
        );
    }

    woohooUrl(endpoint, settings) {
        const baseUrl = String(
            settings.base_url || ""
        )
            .trim()
            .replace(/\/+$/, "");

        endpoint = String(endpoint || "")
            .trim()
            .replace(/^\/+/, "");

        if (!baseUrl || !endpoint) {
            throw new Error(
                "Woohoo API URL configuration is missing."
            );
        }

        if (/\/rest\/v3$/i.test(baseUrl)) {
            endpoint = endpoint.replace(
                /^rest\/v3\//i,
                ""
            );
        }

        return `${baseUrl}/${endpoint}`;
    }

    woohooSettings() {
        const environment = (
            process.env.WOOHOO_ENV || "sandbox"
        ).toLowerCase();

        if (environment === "production") {
            return {
                environment: "production",
                base_url:
                    process.env.BASE_URL_PROD ||
                    process.env.BASE_URL,
                client_id:
                    process.env.WOOHOO_CLIENTID_PROD,
                client_secret:
                    process.env.WOOHOO_CLIENTSECRET_PROD,
                username:
                    process.env.WOOHOO_USERNAME_PROD,
                password:
                    process.env.WOOHOO_PASSWORD_PROD,
                auth:
                    process.env.WOOHOO_AUTH_PROD ||
                    process.env.WOOHOO_AUTH,
                token:
                    process.env.WOOHOO_TOKEN_PROD ||
                    process.env.WOOHOO_TOKEN,
                order:
                    process.env.WOOHOO_ORDER_PROD ||
                    process.env.WOOHOO_ORDER ||
                    "rest/v3/orders",
                status:
                    process.env.WOOHOO_ORDER_STATUS_PROD ||
                    process.env.WOOHOO_ORDER_STATUS ||
                    "rest/v3/order/{refno}/status"
            };
        }

        return {
            environment: "sandbox",
            base_url: process.env.BASE_URL,
            client_id: process.env.WOOHOO_CLIENTID,
            client_secret: process.env.WOOHOO_CLIENTSECRET,
            username: process.env.WOOHOO_USERNAME,
            password: process.env.WOOHOO_PASSWORD,
            auth: process.env.WOOHOO_AUTH,
            token: process.env.WOOHOO_TOKEN,
            order:
                process.env.WOOHOO_ORDER ||
                "rest/v3/orders",
            status:
                process.env.WOOHOO_ORDER_STATUS ||
                "rest/v3/order/{refno}/status"
        };
    }

    async index(req, res) {
        try {
            const page = Math.max(
                parseInt(req.query.page, 10) || 1,
                1
            );

            const limit = Math.min(
                Math.max(parseInt(req.query.limit, 10) || 20, 1),
                100
            );

            const filter = {};

            if (req.user?.role !== "admin") {
                filter.user_id = String(req.user?._id);
            }

            const [orders, total] = await Promise.all([
                Order.find(filter)
                    .sort({ createdAt: -1 })
                    .skip((page - 1) * limit)
                    .limit(limit)
                    .lean(),
                Order.countDocuments(filter)
            ]);

            return res.status(200).json({
                success: true,
                data: orders,
                pagination: {
                    total,
                    page,
                    limit,
                    pages: Math.ceil(total / limit)
                }
            });
        } catch (error) {
            console.error("ORDER INDEX ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to fetch orders."
            });
        }
    }

    async show(req, res) {
        try {
            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(422).json({
                    success: false,
                    message: "Invalid order ID."
                });
            }

            const filter = {
                _id: req.params.id
            };

            if (req.user?.role !== "admin") {
                filter.user_id = String(req.user?._id);
            }

            const order = await Order.findOne(filter).lean();

            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found."
                });
            }

            const transaction = await Transaction.findOne({
                order_id: order._id
            }).lean();

            return res.status(200).json({
                success: true,
                data: {
                    order,
                    transaction
                }
            });
        } catch (error) {
            console.error("ORDER SHOW ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to fetch order details."
            });
        }
    }

    async adminIndex(req, res) {
        try {
            const orders = await Order.find()
                .sort({ createdAt: -1 })
                .lean();

            const userIds = [
                ...new Set(
                    orders
                        .map(order =>
                            order.user_id || order.customer_id
                        )
                        .filter(id =>
                            id &&
                            mongoose.Types.ObjectId.isValid(id)
                        )
                )
            ];

            const users = await User.find({
                _id: { $in: userIds }
            })
                .select("name email mobile phone")
                .lean();

            const userMap = new Map(
                users.map(user => [
                    String(user._id),
                    user
                ])
            );

            const formattedOrders = orders.map(order => {
                const userId = String(
                    order.user_id ||
                    order.customer_id ||
                    ""
                );

                const customer = userMap.get(userId) || null;

                return {
                    ...order,
                    customer: customer
                        ? {
                            _id: customer._id,
                            name: customer.name || "",
                            email: customer.email || "",
                            mobile:
                                customer.mobile ||
                                customer.phone ||
                                ""
                        }
                        : null
                };
            });

            return res.status(200).json({
                success: true,
                message: "Orders fetched successfully.",
                data: formattedOrders
            });
        } catch (error) {
            console.error("ADMIN ORDER INDEX ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to fetch orders."
            });
        }
    }

    async adminShow(req, res) {
        try {
            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(422).json({
                    success: false,
                    message: "Invalid order ID."
                });
            }

            const order = await Order.findById(
                req.params.id
            ).lean();

            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found."
                });
            }

            const userId = order.user_id || order.customer_id;

            let customer = null;

            if (
                userId &&
                mongoose.Types.ObjectId.isValid(String(userId))
            ) {
                customer = await User.findById(userId)
                    .select("name email mobile phone")
                    .lean();
            }

            const transaction = await Transaction.findOne({
                order_id: order._id
            }).lean();

            return res.status(200).json({
                success: true,
                message: "Order details fetched successfully.",
                data: {
                    order,
                    customer: customer
                        ? {
                            _id: customer._id,
                            name: customer.name || "",
                            email: customer.email || "",
                            mobile:
                                customer.mobile ||
                                customer.phone ||
                                ""
                        }
                        : null,
                    transaction
                }
            });
        } catch (error) {
            console.error("ADMIN ORDER SHOW ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to fetch order details.",
                error: error.message
            });
        }
    }
}

module.exports = new OrderController();
