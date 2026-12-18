
const mongoose = require("mongoose");
const Coupon = require("../models/Coupon");
const Product = require("../models/Product");

class CouponController {

    // CREATE COUPON
    async store(req, res) {
        try {
            const {
                title,
                description,
                coupon_code,
                product_ids,
                payment_methods,
                discount_type,
                discount_value,
                max_discount,
                min_order_amount,
                start_date,
                expiry_date,
                usage_limit,
                status
            } = req.body;

            if (
                !title ||
                !coupon_code ||
                !product_ids?.length ||
                !payment_methods?.length ||
                !discount_type ||
                discount_value === undefined ||
                !start_date ||
                !expiry_date
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please fill all required fields."
                });
            }

            const code = coupon_code.trim().toUpperCase();

            const existingCoupon = await Coupon.findOne({
                coupon_code: code
            });

            if (existingCoupon) {
                return res.status(409).json({
                    success: false,
                    message: "Coupon code already exists."
                });
            }

            if (!mongoose.isValidObjectId(product_ids[0]) ||
                product_ids.some(id => !mongoose.isValidObjectId(id))) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product ID."
                });
            }

            const uniqueProductIds = [...new Set(product_ids.map(String))];

            const products = await Product.countDocuments({
                _id: { $in: uniqueProductIds }
            });

            if (products !== uniqueProductIds.length) {
                return res.status(400).json({
                    success: false,
                    message: "One or more selected products do not exist."
                });
            }

            const validMethods = [
                "upi",
                "debit_card",
                "credit_card",
                "net_banking",
                "emi",
                "all"
            ];

            if (
                !payment_methods.every(method => validMethods.includes(method)) ||
                (payment_methods.includes("all") && payment_methods.length > 1)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid payment methods."
                });
            }

            if (!["percentage", "fixed"].includes(discount_type)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid discount type."
                });
            }

            const discount = Number(discount_value);
            const maxDiscount = max_discount === "" || max_discount == null
                ? null
                : Number(max_discount);
            const minOrder = min_order_amount === "" || min_order_amount == null
                ? 0
                : Number(min_order_amount);
            const usageLimit = usage_limit === "" || usage_limit == null
                ? null
                : Number(usage_limit);

            if (!Number.isFinite(discount) || discount <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Discount value must be greater than zero."
                });
            }

            if (discount_type === "percentage" && discount > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Percentage discount cannot exceed 100%."
                });
            }

            if (
                (maxDiscount !== null &&
                    (!Number.isFinite(maxDiscount) || maxDiscount < 0)) ||
                !Number.isFinite(minOrder) ||
                minOrder < 0 ||
                (usageLimit !== null &&
                    (!Number.isInteger(usageLimit) || usageLimit < 1))
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid discount limits or usage limit."
                });
            }

            const startDate = new Date(start_date);
            const expiryDate = new Date(expiry_date);

            if (
                isNaN(startDate.getTime()) ||
                isNaN(expiryDate.getTime()) ||
                expiryDate <= startDate
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide valid campaign dates."
                });
            }

            const coupon = await Coupon.create({
                title: title.trim(),
                description,
                coupon_code: code,
                product_ids: uniqueProductIds,
                payment_methods: [...new Set(payment_methods)],
                discount_type,
                discount_value: discount,
                max_discount: maxDiscount,
                min_order_amount: minOrder,
                start_date: startDate,
                expiry_date: expiryDate,
                usage_limit: usageLimit,
                status: status || "active"
            });

            return res.status(201).json({
                success: true,
                message: "Coupon created successfully.",
                data: coupon
            });

        } catch (error) {
            console.error("Create Coupon Error:", error);

            if (error.code === 11000) {
                return res.status(409).json({
                    success: false,
                    message: "Coupon code already exists."
                });
            }

            return res.status(500).json({
                success: false,
                message: "Failed to create coupon.",
                error: error.message
            });
        }
    }


    // GET ALL COUPONS
    async index(req, res) {
        try {
            const coupons = await Coupon.find()
                .populate("product_ids", "name sku brand_logo")
                .sort({ createdAt: -1 });

            return res.status(200).json({
                success: true,
                message: "Coupons fetched successfully.",
                data: coupons
            });

        } catch (error) {
            console.error("Fetch Coupons Error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch coupons."
            });
        }
    }


    // GET SINGLE COUPON
    async show(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid coupon ID."
                });
            }

            const coupon = await Coupon.findById(id)
                .populate("product_ids", "name sku brand_logo");

            if (!coupon) {
                return res.status(404).json({
                    success: false,
                    message: "Coupon not found."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Coupon fetched successfully.",
                data: coupon
            });

        } catch (error) {
            console.error("Show Coupon Error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch coupon."
            });
        }
    }


    // UPDATE COUPON
    async update(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid coupon ID."
                });
            }

            const coupon = await Coupon.findById(id);

            if (!coupon) {
                return res.status(404).json({
                    success: false,
                    message: "Coupon not found."
                });
            }

            const body = req.body;

            if (body.coupon_code !== undefined) {
                body.coupon_code = body.coupon_code.trim().toUpperCase();

                const duplicate = await Coupon.findOne({
                    coupon_code: body.coupon_code,
                    _id: { $ne: id }
                });

                if (duplicate) {
                    return res.status(409).json({
                        success: false,
                        message: "Coupon code already exists."
                    });
                }
            }

            if (body.product_ids !== undefined) {
                if (
                    !Array.isArray(body.product_ids) ||
                    body.product_ids.length === 0 ||
                    body.product_ids.some(productId =>
                        !mongoose.isValidObjectId(productId)
                    )
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Please select valid products."
                    });
                }

                body.product_ids = [...new Set(body.product_ids.map(String))];

                const productCount = await Product.countDocuments({
                    _id: { $in: body.product_ids }
                });

                if (productCount !== body.product_ids.length) {
                    return res.status(400).json({
                        success: false,
                        message: "One or more products do not exist."
                    });
                }
            }

            if (body.payment_methods !== undefined) {
                const validMethods = [
                    "upi",
                    "debit_card",
                    "credit_card",
                    "net_banking",
                    "emi",
                    "all"
                ];

                if (
                    !Array.isArray(body.payment_methods) ||
                    body.payment_methods.length === 0 ||
                    !body.payment_methods.every(method =>
                        validMethods.includes(method)
                    ) ||
                    (body.payment_methods.includes("all") &&
                        body.payment_methods.length > 1)
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid payment methods."
                    });
                }
            }

            const discountType = body.discount_type ?? coupon.discount_type;
            const discountValue = body.discount_value ?? coupon.discount_value;
            const maxDiscount = body.max_discount !== undefined
                ? body.max_discount
                : coupon.max_discount;
            const minOrder = body.min_order_amount !== undefined
                ? body.min_order_amount
                : coupon.min_order_amount;
            const usageLimit = body.usage_limit !== undefined
                ? body.usage_limit
                : coupon.usage_limit;

            if (!["percentage", "fixed"].includes(discountType)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid discount type."
                });
            }

            if (
                !Number.isFinite(Number(discountValue)) ||
                Number(discountValue) <= 0 ||
                (discountType === "percentage" && Number(discountValue) > 100)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid discount value."
                });
            }

            if (
                (maxDiscount != null &&
                    (!Number.isFinite(Number(maxDiscount)) || Number(maxDiscount) < 0)) ||
                !Number.isFinite(Number(minOrder)) ||
                Number(minOrder) < 0 ||
                (usageLimit != null &&
                    (!Number.isInteger(Number(usageLimit)) || Number(usageLimit) < 1))
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid coupon limits."
                });
            }

            const startDate = new Date(body.start_date ?? coupon.start_date);
            const expiryDate = new Date(body.expiry_date ?? coupon.expiry_date);

            if (
                isNaN(startDate.getTime()) ||
                isNaN(expiryDate.getTime()) ||
                expiryDate <= startDate
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid campaign dates."
                });
            }

            const allowedFields = [
                "title",
                "description",
                "coupon_code",
                "product_ids",
                "payment_methods",
                "discount_type",
                "discount_value",
                "max_discount",
                "min_order_amount",
                "start_date",
                "expiry_date",
                "usage_limit",
                "status"
            ];

            allowedFields.forEach(field => {
                if (body[field] !== undefined) {
                    coupon[field] = body[field];
                }
            });

            coupon.start_date = startDate;
            coupon.expiry_date = expiryDate;

            await coupon.save();

            return res.status(200).json({
                success: true,
                message: "Coupon updated successfully.",
                data: coupon
            });

        } catch (error) {
            console.error("Update Coupon Error:", error);

            if (error.code === 11000) {
                return res.status(409).json({
                    success: false,
                    message: "Coupon code already exists."
                });
            }

            return res.status(500).json({
                success: false,
                message: "Failed to update coupon."
            });
        }
    }


    // DELETE COUPON
    async destroy(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid coupon ID."
                });
            }

            const coupon = await Coupon.findByIdAndDelete(id);

            if (!coupon) {
                return res.status(404).json({
                    success: false,
                    message: "Coupon not found."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Coupon deleted successfully."
            });

        } catch (error) {
            console.error("Delete Coupon Error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to delete coupon."
            });
        }
    }


    // CHANGE COUPON STATUS
    async changeStatus(req, res) {
        try {
            const { id } = req.params;
            const { status } = req.body;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid coupon ID."
                });
            }

            if (!["active", "inactive"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid coupon status."
                });
            }

            const coupon = await Coupon.findByIdAndUpdate(
                id,
                { status },
                { new: true, runValidators: true }
            );

            if (!coupon) {
                return res.status(404).json({
                    success: false,
                    message: "Coupon not found."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Coupon status updated successfully.",
                data: coupon
            });

        } catch (error) {
            console.error("Coupon Status Error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to update coupon status."
            });
        }
    }
    
    // PUBLIC COUPONS - CUSTOMER PRODUCT PAGE
    async publicCoupons(req, res) {
        try {
            const { product_id } = req.query;

            if (!product_id || !mongoose.isValidObjectId(product_id)) {
                return res.status(400).json({
                    success: false,
                    message: "Valid product ID is required."
                });
            }

            const now = new Date();

            const coupons = await Coupon.find({
                status: "active",

                product_ids: new mongoose.Types.ObjectId(product_id),

                start_date: { $lte: now },
                expiry_date: { $gte: now },

                $or: [
                    { usage_limit: null },
                    { usage_limit: { $exists: false } },
                    {
                        $expr: {
                            $lt: [
                                { $ifNull: ["$used_count", 0] },
                                "$usage_limit"
                            ]
                        }
                    }
                ]
            })
                .select(
                    "title description coupon_code product_ids payment_methods discount_type discount_value max_discount min_order_amount start_date expiry_date usage_limit"
                )
                .sort({ createdAt: -1 })
                .lean();

            return res.status(200).json({
                success: true,
                message: "Product coupons fetched successfully.",
                data: coupons
            });

        } catch (error) {
            console.error("Public Coupons Error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch product coupons."
            });
        }
    }

}

module.exports = new CouponController();
