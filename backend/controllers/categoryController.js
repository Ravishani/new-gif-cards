
const mongoose = require("mongoose");
const Category = require("../models/Category");
const Product = require("../models/Product");

const makeSlug = (value) => {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
};

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const getProductIds = (ids) => {
    if (!Array.isArray(ids)) {
        return null;
    }

    const uniqueIds = [...new Set(ids.map((id) => String(id).trim()))];

    if (
        uniqueIds.some(
            (id) => !mongoose.Types.ObjectId.isValid(id)
        )
    ) {
        return null;
    }

    return uniqueIds;
};

const validateProducts = async (ids) => {
    if (!ids.length) {
        return true;
    }

    const count = await Product.countDocuments({
        _id: { $in: ids },
    });

    return count === ids.length;
};

const populateCategory = (query) => {
    return query.populate({
        path: "productIds",
        select: "name title product_name productName sku image images price amount status categoryIds",
    });
};

const syncCategoryProducts = async (categoryId, productIds) => {
    const categoryObjectId = new mongoose.Types.ObjectId(categoryId);

    await Product.updateMany(
        {
            categoryIds: categoryObjectId,
            _id: { $nin: productIds },
        },
        {
            $pull: {
                categoryIds: categoryObjectId,
            },
        }
    );

    if (productIds.length) {
        await Product.updateMany(
            {
                _id: { $in: productIds },
            },
            {
                $addToSet: {
                    categoryIds: categoryObjectId,
                },
            }
        );
    }
};

exports.getCategories = async (req, res) => {
    try {
        const categories = await populateCategory(
            Category.find()
        )
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: categories.length,
            data: categories,
        });
    } catch (error) {
        console.error("Get Categories Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch categories.",
            error: error.message,
        });
    }
};

exports.getCategoryById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID.",
            });
        }

        const category = await populateCategory(
            Category.findById(id)
        ).lean();

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: category,
        });
    } catch (error) {
        console.error("Get Category Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch category.",
            error: error.message,
        });
    }
};

exports.createCategory = async (req, res) => {
    try {
        const {
            name,
            description = "",
            productIds = [],
        } = req.body;

        if (
            !name ||
            typeof name !== "string" ||
            !name.trim()
        ) {
            return res.status(422).json({
                success: false,
                message: "Category name is required.",
            });
        }

        if (typeof description !== "string") {
            return res.status(422).json({
                success: false,
                message: "Invalid category description.",
            });
        }

        const ids = getProductIds(productIds);

        if (!ids) {
            return res.status(422).json({
                success: false,
                message: "Invalid product IDs.",
            });
        }

        const categoryName = name.trim();
        const slug = makeSlug(categoryName);

        if (!slug) {
            return res.status(422).json({
                success: false,
                message: "Please enter a valid category name.",
            });
        }

        const existing = await Category.findOne({
            $or: [
                {
                    name: {
                        $regex: `^${escapeRegex(categoryName)}$`,
                        $options: "i",
                    },
                },
                { slug },
            ],
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Category already exists.",
            });
        }

        const validProducts = await validateProducts(ids);

        if (!validProducts) {
            return res.status(422).json({
                success: false,
                message: "One or more selected products were not found.",
            });
        }

        const category = await Category.create({
            name: categoryName,
            slug,
            description: description.trim(),
        });

        await syncCategoryProducts(category._id, ids);

        const updatedCategory = await populateCategory(
            Category.findById(category._id)
        );

        return res.status(201).json({
            success: true,
            message: "Category created successfully.",
            data: updatedCategory,
        });
    } catch (error) {
        console.error("Create Category Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create category.",
            error: error.message,
        });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            name,
            description = "",
            productIds = [],
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID.",
            });
        }

        if (
            !name ||
            typeof name !== "string" ||
            !name.trim()
        ) {
            return res.status(422).json({
                success: false,
                message: "Category name is required.",
            });
        }

        if (typeof description !== "string") {
            return res.status(422).json({
                success: false,
                message: "Invalid category description.",
            });
        }

        const ids = getProductIds(productIds);

        if (!ids) {
            return res.status(422).json({
                success: false,
                message: "Invalid product IDs.",
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        const categoryName = name.trim();
        const slug = makeSlug(categoryName);

        if (!slug) {
            return res.status(422).json({
                success: false,
                message: "Please enter a valid category name.",
            });
        }

        const existing = await Category.findOne({
            _id: { $ne: id },
            $or: [
                {
                    name: {
                        $regex: `^${escapeRegex(categoryName)}$`,
                        $options: "i",
                    },
                },
                { slug },
            ],
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Another category already uses this name.",
            });
        }

        const validProducts = await validateProducts(ids);

        if (!validProducts) {
            return res.status(422).json({
                success: false,
                message: "One or more selected products were not found.",
            });
        }

        category.name = categoryName;
        category.slug = slug;
        category.description = description.trim();

        await category.save();

        await syncCategoryProducts(category._id, ids);

        const updatedCategory = await populateCategory(
            Category.findById(category._id)
        );

        return res.status(200).json({
            success: true,
            message: "Category updated successfully.",
            data: updatedCategory,
        });
    } catch (error) {
        console.error("Update Category Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to update category.",
            error: error.message,
        });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID.",
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        await Product.updateMany(
            {
                categoryIds: category._id,
            },
            {
                $pull: {
                    categoryIds: category._id,
                },
            }
        );

        await Category.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully.",
        });
    } catch (error) {
        console.error("Delete Category Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete category.",
            error: error.message,
        });
    }
};
