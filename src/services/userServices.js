// src/services/userServices.js
import db from "../database/databases.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import sendMail from "./mailService.js";
import dotenv from "dotenv";
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "secret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";

/** Generate JWT */
const createToken = (payload) =>
  jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

/** ===========================================================
 * GET ALL USERS
 * =========================================================== */
export const getAllUsers = (params = {}) => {
  return new Promise((resolve, reject) => {
    let { search, filterField, filterValue, sortBy, sortDir, page, limit } =
      params;

    const offset = page && limit ? (Number(page) - 1) * Number(limit) : 0;
    limit = limit ? Number(limit) : null;

    let sql = `SELECT id, email, phone, avatar, createdAt, fullname, is_verified
               FROM users WHERE 1=1`;
    const values = [];

    if (filterField && filterValue !== undefined && filterValue !== "") {
      sql += ` AND \`${filterField}\` = ?`;
      values.push(filterValue);
    }

    if (search) {
      sql += " AND (fullname LIKE ? OR email LIKE ?)";
      values.push(`%${search}%`, `%${search}%`);
    }

    if (sortBy) {
      const dir = sortDir && /^(ASC|DESC)$/i.test(sortDir) ? sortDir : "ASC";
      sql += ` ORDER BY \`${sortBy}\` ${dir}`;
    } else {
      sql += ` ORDER BY createdAt DESC`;
    }

    if (limit) {
      sql += " LIMIT ? OFFSET ?";
      values.push(limit, offset);
    }

    db.query(sql, values, (err, results) => {
      if (err) return reject(err);
      resolve(results);
    });
  });
};

/** ===========================================================
 * GET USER BY ID
 * =========================================================== */
export const getUserById = (id) => {
  return new Promise((resolve, reject) => {
    db.query(
      "SELECT id, email, phone, avatar, createdAt, fullname, is_verified FROM users WHERE id = ?",
      [id],
      (err, results) => {
        if (err) return reject(err);
        resolve(results[0] || null);
      }
    );
  });
};

export const findUserByEmail = (email) => {
  return new Promise((resolve, reject) => {
    db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
      if (err) return reject(err);
      resolve(results[0] || null);
    });
  });
};

export const registerUser = async (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!data.fullname || !data.email || !data.password)
        return reject(new Error("Pastikan data anda sudah lengkap!"));

      const existing = await findUserByEmail(data.email);
      if (existing) return reject(new Error("Email sudah terdaftar"));

      const hashedPassword = await bcrypt.hash(data.password, 10);

      const verification_token = uuidv4();

      const query = `
        INSERT INTO users (
          fullname, 
          email, 
          password, 
          phone, 
          avatar, 
          verification_token, 
          is_verified,
          createdAt
        )
        VALUES (?,?,?,?,?,?,0,NOW())
      `;

      const values = [
        data.fullname,
        data.email,
        hashedPassword,
        data.phone || null,
        data.avatar || "/images/profile.png",
        verification_token,
      ];

      db.query(query, values, (err, result) => {
        if (err) return reject(err);

        // Kirim email verifikasi tanpa mengganggu response
        sendMail(data.email, verification_token, data.fullname)
          .then((info) => {
            console.log("Verification email sent:", info && info.messageId);
          })
          .catch((mailErr) => {
            console.error("sendMail error:", mailErr.message);
          });

        resolve({
          message: "User registered successfully. Please verify your email.",
        });
      });
    } catch (err) {
      reject(err);
    }
  });
};

export const loginUser = (email, password) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!email || !password)
        return reject(
          Object.assign(new Error("Email dan password wajib diisi"), {
            status: 400,
          })
        );

      const user = await findUserByEmail(email);
      if (!user)
        return reject(
          Object.assign(new Error("Email atau password salah"), {
            status: 401,
          })
        );

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch)
        return reject(
          Object.assign(new Error("Email atau password salah"), {
            status: 401,
          })
        );

      if (!user.is_verified) {
        return reject(
          Object.assign(new Error("Email belum terverifikasi"), {
            status: 403,
          })
        );
      }

      const token = createToken({ id: user.id, email: user.email });

      const safeUser = {
        id: user.id,
        fullname: user.fullname,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        is_verified: user.is_verified,
      };

      resolve({ token, user: safeUser });
    } catch (err) {
      reject(err);
    }
  });
};

export const verifyEmail = (token) => {
  return new Promise((resolve, reject) => {
    if (!token)
      return reject(
        Object.assign(new Error("Token diperlukan"), { status: 400 })
      );

    db.query(
      "SELECT id FROM users WHERE verification_token = ?",
      [token],
      (err, results) => {
        if (err) return reject(err);

        if (!results || results.length === 0)
          return reject(
            Object.assign(new Error("Invalid verification token"), {
              status: 404,
            })
          );

        const id = results[0].id;

        db.query(
          "UPDATE users SET is_verified = 1, verification_token = NULL WHERE id = ?",
          [id],
          (err2) => {
            if (err2) return reject(err2);
            resolve({ message: "Email verified successfully" });
          }
        );
      }
    );
  });
};

export const updateUser = (id, data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const fields = [];
      const values = [];

      if (data.fullname) {
        fields.push("fullname = ?");
        values.push(data.fullname);
      }
      if (data.email) {
        fields.push("email = ?");
        values.push(data.email);
      }
      if (data.phone) {
        fields.push("phone = ?");
        values.push(data.phone);
      }
      if (data.avatar) {
        fields.push("avatar = ?");
        values.push(data.avatar);
      }
      if (data.password) {
        const hash = await bcrypt.hash(data.password, 10);
        fields.push("password = ?");
        values.push(hash);
      }

      if (fields.length === 0) return resolve({ message: "No changes" });

      const sql = `UPDATE users SET ${fields.join(", ")} WHERE id = ?`;
      values.push(id);

      db.query(sql, values, (err) => {
        if (err) return reject(err);
        resolve({ message: "User updated successfully" });
      });
    } catch (err) {
      reject(err);
    }
  });
};

export const deleteUser = (id) => {
  return new Promise((resolve, reject) => {
    db.query("DELETE FROM users WHERE id = ?", [id], (err) => {
      if (err) return reject(err);
      resolve({ message: "User deleted successfully" });
    });
  });
};
