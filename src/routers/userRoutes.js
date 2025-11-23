// src/routers/userRoutes.js
import express from "express";
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  registerUser,
  loginUser,
  verifyEmail,
} from "../services/userServices.js";
import authMiddleware from "../middleware/authMiddleware.js";
import multer from "multer";
import path from "path";
import fs from "fs";

const router = express.Router();

/* Multer config for uploads */
const uploadDir = path.resolve("uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB

// register

router.post("/register", async (req, res) => {
  try {
    const result = await registerUser(req.body);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// verify email endpoint (GET ?token=xxx or /verify/:token)
router.get("/verify-email", async (req, res) => {
  try {
    const token = req.query.token;
    const result = await verifyEmail(token);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await loginUser(email, password);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// protected: get all users (support query params)
router.get("/users", authMiddleware.verifyToken, async (req, res) => {
  try {
    // pass allowed query params for filter/sort/search
    const params = {
      search: req.query.search,
      filterField: req.query.filterField,
      filterValue: req.query.filterValue,
      sortBy: req.query.sortBy,
      sortDir: req.query.sortDir,
      page: req.query.page,
      limit: req.query.limit,
    };
    const result = await getAllUsers(params);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// get by id (protected)
router.get("/users/:id", authMiddleware.verifyToken, async (req, res) => {
  try {
    const result = await getUserById(req.params.id);
    if (!result) return res.status(404).json({ error: "User not found" });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// update user (protected)
router.put("/users/:id", authMiddleware.verifyToken, async (req, res) => {
  try {
    const result = await updateUser(req.params.id, req.body);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// delete user (protected)
router.delete("/users/:id", authMiddleware.verifyToken, async (req, res) => {
  try {
    const result = await deleteUser(req.params.id);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// upload avatar
router.post(
  "/upload",
  authMiddleware.verifyToken,
  upload.single("avatar"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const url = `/uploads/${req.file.filename}`;

      // update avatar user di database
      await updateUser(req.user.id, { avatar: url });

      res.json({
        message: "Avatar updated successfully",
        avatar_url: url,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

export default router;
