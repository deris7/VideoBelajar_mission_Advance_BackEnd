import express from "express";
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../services/productServices.js";

const router = express.Router();

/** GET ALL PRODUCTS + FILTER + SORT + SEARCH */
router.get("/", async (req, res) => {
  try {
    const products = await getAllProducts(req.query); // ← DIBENERIN DI SINI
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** GET PRODUCT BY ID */
router.get("/:id", async (req, res) => {
  try {
    const product = await getProductById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** CREATE PRODUCT */
router.post("/", async (req, res) => {
  try {
    const result = await createProduct(req.body);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** UPDATE PRODUCT (PATCH) */
router.patch("/:id", async (req, res) => {
  try {
    const result = await updateProduct(req.params.id, req.body);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** DELETE PRODUCT */
router.delete("/:id", async (req, res) => {
  try {
    const result = await deleteProduct(req.params.id);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
