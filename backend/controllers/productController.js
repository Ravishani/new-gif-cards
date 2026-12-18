
const Product = require("../models/Product");
const mongoose = require("mongoose");
const crypto = require("crypto");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const uploadDirectory = path.join(__dirname, "../uploads/products");

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${extension}`;

        cb(null, filename);
    }
});

const uploadProductImage = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype || !file.mimetype.startsWith("image/")) {
            return cb(new Error("Only image files are allowed."));
        }

        cb(null, true);
    }
}).single("image");

const getEnvValue = (key) => {
    const value = process.env[key];

    return typeof value === "string" ? value.trim() : "";
};

const getWoohooConfig = (environmentOverride) => {
    const environment = String(
        environmentOverride || process.env.WOOHOO_ENV || "sandbox"
    ).trim().toLowerCase();

    if (!["sandbox", "production"].includes(environment)) {
        throw new Error("Invalid Woohoo environment. Use sandbox or production.");
    }

    const production = environment === "production";

    return {
        environment,

        baseUrl: getEnvValue(
            production ? "BASE_URL_PROD" : "BASE_URL"
        ),

        clientId: getEnvValue(
            production ? "WOOHOO_CLIENTID_PROD" : "WOOHOO_CLIENTID"
        ),

        clientSecret: getEnvValue(
            production ? "WOOHOO_CLIENTSECRET_PROD" : "WOOHOO_CLIENTSECRET"
        ),

        username: getEnvValue(
            production ? "WOOHOO_USERNAME_PROD" : "WOOHOO_USERNAME"
        ),

        password: getEnvValue(
            production ? "WOOHOO_PASSWORD_PROD" : "WOOHOO_PASSWORD"
        ),

        authEndpoint: getEnvValue(
            production ? "WOOHOO_AUTH_PROD" : "WOOHOO_AUTH"
        ),

        tokenEndpoint: getEnvValue(
            production ? "WOOHOO_TOKEN_PROD" : "WOOHOO_TOKEN"
        ),

        productsEndpoint: getEnvValue("WOOHOO_PRODUCTS_ENDPOINT")
    };
};

const parseResponse = async (response) => {
    const text = await response.text();

    try {
        return text ? JSON.parse(text) : {};
    } catch {
        return {
            message: text
        };
    }
};

const makeWoohooRequest = async (url, options = {}) => {
    const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(30000)
    });

    const data = await parseResponse(response);

    return {
        success: response.ok,
        status: response.status,
        data
    };
};

const woohooAuthentication = async (environment) => {
    try {
        const config = getWoohooConfig(environment);

        const {
            baseUrl,
            clientId,
            clientSecret,
            username,
            password,
            authEndpoint,
            tokenEndpoint
        } = config;

        const missingFields = [];

        const prefix = config.environment === "production" ? "_PROD" : "";

        if (!baseUrl) {
            missingFields.push(`BASE_URL${prefix}`);
        }

        if (!clientId) {
            missingFields.push(`WOOHOO_CLIENTID${prefix}`);
        }

        if (!clientSecret) {
            missingFields.push(`WOOHOO_CLIENTSECRET${prefix}`);
        }

        if (!username) {
            missingFields.push(`WOOHOO_USERNAME${prefix}`);
        }

        if (!password) {
            missingFields.push(`WOOHOO_PASSWORD${prefix}`);
        }

        if (!authEndpoint) {
            missingFields.push(`WOOHOO_AUTH${prefix}`);
        }

        if (!tokenEndpoint) {
            missingFields.push(`WOOHOO_TOKEN${prefix}`);
        }

        if (missingFields.length) {
            return {
                success: false,
                message: "Woohoo authentication configuration is missing.",
                missingFields
            };
        }

        const base = baseUrl.replace(/\/+$/, "");

        const authUrl =
            `${base}/${authEndpoint.replace(/^\/+/, "")}`;

        const tokenUrl =
            `${base}/${tokenEndpoint.replace(/^\/+/, "")}`;

        console.log("Woohoo Authentication Environment:", config.environment);

        const authResponse = await makeWoohooRequest(authUrl, {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                clientId,
                username,
                password
            })
        });

        if (!authResponse.success) {
            console.error("Woohoo Authorization Error:", {
                environment: config.environment,
                status: authResponse.status,
                response: authResponse.data
            });

            return {
                success: false,
                status: authResponse.status,
                message: "Unable to create Woohoo authorization code.",
                response: authResponse.data
            };
        }

        const authCode = authResponse.data?.authorizationCode;

        if (!authCode) {
            return {
                success: false,
                message: "Woohoo authorization code was not received.",
                response: authResponse.data
            };
        }

        const tokenResponse = await makeWoohooRequest(tokenUrl, {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                clientId,
                clientSecret,
                authorizationCode: authCode
            })
        });

        if (!tokenResponse.success) {
            console.error("Woohoo Token Error:", {
                environment: config.environment,
                status: tokenResponse.status,
                response: tokenResponse.data
            });

            return {
                success: false,
                status: tokenResponse.status,
                message: "Unable to generate Woohoo authentication token.",
                response: tokenResponse.data
            };
        }

        const authToken = tokenResponse.data?.token;

        if (!authToken) {
            return {
                success: false,
                message: "Woohoo authentication token was not received.",
                response: tokenResponse.data
            };
        }

        return {
            success: true,
            token: authToken,
            environment: config.environment
        };

    } catch (error) {
        console.error("Woohoo Authentication Error:", error.message);

        return {
            success: false,
            message: error.message
        };
    }
};

const parseProviderDate = (value) => {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
};

const parseArrayField = (value) => {
    if (Array.isArray(value)) {
        return value;
    }

    if (typeof value === "string") {
        try {
            const parsed = JSON.parse(value);

            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    return [];
};

const getLocalImagePath = (imagePath) => {
    if (!imagePath || typeof imagePath !== "string") {
        return null;
    }

    const normalizedPath = imagePath.replace(/\\/g, "/");

    if (!normalizedPath.startsWith("/uploads/products/")) {
        return null;
    }

    return path.join(
        uploadDirectory,
        path.basename(normalizedPath)
    );
};

const deleteLocalImage = async (imagePath) => {
    const localPath = getLocalImagePath(imagePath);

    if (!localPath) {
        return;
    }

    try {
        await fs.promises.unlink(localPath);
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error("Image Delete Error:", error.message);
        }
    }
};

const syncProducts = async (req, res) => {
    try {
        const environment = req.body?.environment || undefined;

        const config = getWoohooConfig(environment);

        const {
            baseUrl,
            clientSecret,
            productsEndpoint
        } = config;

        const missingFields = [];

        if (!baseUrl) {
            missingFields.push(
                config.environment === "production"
                    ? "BASE_URL_PROD"
                    : "BASE_URL"
            );
        }

        if (!clientSecret) {
            missingFields.push(
                config.environment === "production"
                    ? "WOOHOO_CLIENTSECRET_PROD"
                    : "WOOHOO_CLIENTSECRET"
            );
        }

        if (!productsEndpoint) {
            missingFields.push("WOOHOO_PRODUCTS_ENDPOINT");
        }

        if (missingFields.length) {
            return res.status(500).json({
                success: false,
                message: "Woohoo product API configuration is missing.",
                environment: config.environment,
                missingFields
            });
        }

        const authResponse = await woohooAuthentication(
            config.environment
        );

        if (!authResponse.success) {
            return res.status(502).json({
                success: false,
                message: authResponse.message,
                environment: config.environment,
                status: authResponse.status || 502,
                response: authResponse.response || null,
                missingFields: authResponse.missingFields || []
            });
        }

        const authToken = authResponse.token;

       const woohooUrl = `${baseUrl.replace(/\/+$/, "")}/${productsEndpoint.replace(/^\/+/, "")}`;

        const dateAtClient = new Date().toISOString();

        const encodedUrl = encodeURIComponent(woohooUrl)
            .replace(/[!'()*]/g, (char) =>
                `%${char.charCodeAt(0).toString(16).toUpperCase()}`
            );

        const signature = crypto
            .createHmac("sha512", clientSecret)
            .update(`GET&${encodedUrl}`)
            .digest("hex");

        const response = await makeWoohooRequest(woohooUrl, {
            method: "GET",
            headers: {
                dateAtClient,
                signature,
                Authorization: `Bearer ${authToken}`,
                Accept: "application/json",
                "Content-Type": "application/json"
            }
        });

        if (!response.success) {
            return res.status(response.status).json({
                success: false,
                message: "Woohoo API request failed.",
                environment: config.environment,
                status: response.status,
                response: response.data
            });
        }

        const products = response.data?.products || [];

        if (!Array.isArray(products)) {
            return res.status(502).json({
                success: false,
                message: "Invalid products response received from Woohoo.",
                response: response.data
            });
        }

        let totalCreated = 0;
        let totalSkipped = 0;

        const syncErrors = [];

        for (const item of products) {
            try {
                if (!item.sku) {
                    totalSkipped++;
                    continue;
                }

                const sku = String(item.sku).trim();

                if (!sku) {
                    totalSkipped++;
                    continue;
                }

                const existingProduct = await Product.findOne({
                    sku
                })
                    .select("_id")
                    .lean();

                if (existingProduct) {
                    totalSkipped++;
                    continue;
                }

                const productData = {
                    sku,
                    name: item.name || "",
                    url: item.url || null,
                    status: "new",

                    currency_code: item.currency?.code || null,
                    currency_symbol: item.currency?.symbol || null,
                    currency_numeric_code: item.currency?.numericCode ?? null,

                    min_price: item.minPrice ?? null,
                    max_price: item.maxPrice ?? null,

                    offer_short_desc: item.offerShortDesc || null,
                    couponcode_desc: item.couponcodeDesc || null,

                    related_product_options: item.relatedProductOptions ?? null,
                    price: item.price ?? null,
                    discounts: item.discounts ?? [],
                    images: item.images ?? [],

                    brand_logo: item.brandLogo || null,

                    emi_applicable: item.emiApplicable ?? false,
                    emi_applicable_message: item.emiApplicableMessage || null,

                    travel_pass: item.travelPass ?? null,
                    denomination_identifier: item.denominationIdentifier || null,

                    provider_created_at: parseProviderDate(item.createdAt),
                    provider_updated_at: parseProviderDate(item.updatedAt),

                    position: item.position ?? 0,

                    campaigns: item.campaigns ?? null,
                    corporate_discounts: item.corporateDiscounts ?? null,

                    raw_payload: item
                };

                await Product.create(productData);

                totalCreated++;

            } catch (error) {
                if (error.code === 11000) {
                    totalSkipped++;
                    continue;
                }

                syncErrors.push({
                    sku: item.sku || null,
                    message: error.message
                });

                console.error("Product Sync Error:", {
                    sku: item.sku || null,
                    message: error.message
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: `${totalCreated} new products saved successfully. ${totalSkipped} existing products skipped.`,
            data: {
                environment: config.environment,
                totalReceived: products.length,
                totalNewProductsSaved: totalCreated,
                totalCreated,
                totalSkipped,
                totalUpdated: 0,
                errors: syncErrors
            }
        });

    } catch (error) {
        console.error("Woohoo Product Sync Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const createProduct = async (req, res) => {
    try {
        const productData = {
            ...req.body,
            status: "new"
        };

        if (req.body.categoryIds !== undefined) {
            productData.categoryIds = parseArrayField(
                req.body.categoryIds
            );
        }

        if (req.file) {
            productData.brand_logo =
                `/uploads/products/${req.file.filename}`;
        }

        const product = await Product.create(productData);

        return res.status(201).json({
            success: true,
            message: "Product created successfully.",
            data: product
        });

    } catch (error) {
        if (req.file) {
            await deleteLocalImage(
                `/uploads/products/${req.file.filename}`
            );
        }

        return res.status(error.code === 11000 ? 409 : 500).json({
            success: false,
            message: error.code === 11000
                ? "Product SKU already exists."
                : error.message
        });
    }
};

const getProducts = async (req, res) => {
    try {
        const {
            search = "",
            currency_code,
            emi_applicable,
            sortBy = "createdAt",
            sortOrder = "desc"
        } = req.query;

        const filter = {};

        if (search.trim()) {
            const searchValue = search.trim();

            filter.$or = [
                {
                    name: {
                        $regex: searchValue,
                        $options: "i"
                    }
                },
                {
                    sku: {
                        $regex: searchValue,
                        $options: "i"
                    }
                },
                {
                    denomination_identifier: {
                        $regex: searchValue,
                        $options: "i"
                    }
                },
                {
                    currency_code: {
                        $regex: searchValue,
                        $options: "i"
                    }
                }
            ];
        }

        if (currency_code) {
            filter.currency_code = currency_code;
        }

        if (emi_applicable !== undefined) {
            filter.emi_applicable = emi_applicable === "true";
        }

        const allowedSortFields = [
            "name",
            "sku",
            "min_price",
            "max_price",
            "position",
            "createdAt",
            "updatedAt"
        ];

        const selectedSort = allowedSortFields.includes(sortBy)
            ? sortBy
            : "createdAt";

        const sortDirection = sortOrder === "asc" ? 1 : -1;

        const products = await Product.find(filter)
            .sort({
                [selectedSort]: sortDirection
            })
            .lean();

        return res.status(200).json({
            success: true,
            message: "Products fetched successfully.",
            data: products
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const product = await Product.findById(id).lean();

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product fetched successfully.",
            data: product
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getProductBySlug = async (req, res) => {
    try {
        const { slug } = req.params;

        if (!slug || !slug.trim()) {
            return res.status(400).json({
                success: false,
                message: "Product identifier is required."
            });
        }

        const identifier = slug.trim();

        const conditions = [
            {
                url: identifier
            },
            {
                sku: identifier
            }
        ];

        if (mongoose.Types.ObjectId.isValid(identifier)) {
            conditions.push({
                _id: new mongoose.Types.ObjectId(identifier)
            });
        }

        const product = await Product.findOne({
            $or: conditions
        }).lean();

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Gift card product not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Gift card details fetched successfully.",
            data: product
        });

    } catch (error) {
        console.error("Get Product Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch product details.",
            error: error.message
        });
    }
};

const updateProduct = async (req, res) => {
    let uploadedImagePath = null;

    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            if (req.file) {
                await deleteLocalImage(
                    `/uploads/products/${req.file.filename}`
                );
            }

            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            if (req.file) {
                await deleteLocalImage(
                    `/uploads/products/${req.file.filename}`
                );
            }

            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        const updateData = {};

        if (req.body.status !== undefined) {
            updateData.status = req.body.status;
        }

        if (req.body.categoryIds !== undefined) {
            updateData.categoryIds = parseArrayField(
                req.body.categoryIds
            );
        }

        if (req.body.name !== undefined) {
            updateData.name = req.body.name;
        }

        if (req.body.url !== undefined) {
            updateData.url = req.body.url;
        }

        const oldImagePath = product.brand_logo;

        if (req.file) {
            uploadedImagePath =
                `/uploads/products/${req.file.filename}`;

            updateData.brand_logo = uploadedImagePath;

        } else if (
            req.body.removeImage === "true" ||
            req.body.removeImage === true
        ) {
            updateData.brand_logo = null;
        }

        Object.assign(product, updateData);

        await product.save();

        if (
            (req.file || updateData.brand_logo === null) &&
            oldImagePath &&
            oldImagePath !== updateData.brand_logo
        ) {
            await deleteLocalImage(oldImagePath);
        }

        return res.status(200).json({
            success: true,
            message: "Product updated successfully.",
            data: product
        });

    } catch (error) {
        if (uploadedImagePath) {
            await deleteLocalImage(uploadedImagePath);
        } else if (req.file) {
            await deleteLocalImage(
                `/uploads/products/${req.file.filename}`
            );
        }

        return res.status(error.code === 11000 ? 409 : 500).json({
            success: false,
            message: error.code === 11000
                ? "Product SKU already exists."
                : error.message
        });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const product = await Product.findByIdAndDelete(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        await deleteLocalImage(product.brand_logo);

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully."
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    uploadProductImage,
    createProduct,
    getProducts,
    getProductById,
    getProductBySlug,
    updateProduct,
    deleteProduct,
    syncProducts
};
