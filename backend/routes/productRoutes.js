
const express = require("express");
const router = express.Router();

const {
    uploadProductImage,
    syncProducts,
    createProduct,
    getProducts,
    getProductById,
    getProductBySlug,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");

router.post("/sync", syncProducts);

router.get("/", getProducts);

router.post(
    "/",
    uploadProductImage,
    createProduct
);

// Details by URL / SKU / MongoDB ID
router.get("/details/:slug", getProductBySlug);

router.get("/:id", getProductById);

router.put(
    "/:id",
    uploadProductImage,
    updateProduct
);

router.delete("/:id", deleteProduct);

module.exports = router;
