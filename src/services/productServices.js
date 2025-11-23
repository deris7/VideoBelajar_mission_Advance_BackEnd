import db from "../database/databases.js";

export const getAllProducts = async (query) => {
  return new Promise((resolve, reject) => {
    let sql = "SELECT * FROM products WHERE 1=1";
    const params = [];

    if (query.search) {
      sql += " AND (title LIKE ? OR tutor_name LIKE ? OR description LIKE ?)";
      params.push(
        `%${query.search}%`,
        `%${query.search}%`,
        `%${query.search}%`
      );
    }

    if (query.minPrice) {
      sql += " AND price >= ?";
      params.push(query.minPrice);
    }

    if (query.maxPrice) {
      sql += " AND price <= ?";
      params.push(query.maxPrice);
    }

    if (query.sortBy) {
      const allowedSort = ["price", "title", "tutor_name", "created_at"];
      if (allowedSort.includes(query.sortBy)) {
        const dir =
          query.order && query.order.toUpperCase() === "DESC" ? "DESC" : "ASC";
        sql += ` ORDER BY ${query.sortBy} ${dir}`;
      }
    }

    db.query(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
};

export const getProductById = async (id) => {
  return new Promise((resolve, reject) => {
    db.query("SELECT * FROM products WHERE id = ?", [id], (err, rows) => {
      if (err) return reject(err);
      resolve(rows[0] || null);
    });
  });
};

export const createProduct = async (data) => {
  return new Promise((resolve, reject) => {
    const { tutor_name, title, description, price, image } = data;

    db.query(
      `INSERT INTO products (tutor_name, title, description, price, image)
       VALUES (?, ?, ?, ?, ?)`,
      [tutor_name, title, description, price, image],
      (err) => {
        if (err) return reject(err);
        resolve({ message: "Product added successfully" });
      }
    );
  });
};

export const updateProduct = async (id, data) => {
  return new Promise((resolve, reject) => {
    const { tutor_name, title, description, price, image } = data;

    db.query(
      `UPDATE products 
       SET tutor_name=?, title=?, description=?, price=?, image=? 
       WHERE id=?`,
      [tutor_name, title, description, price, image, id],
      (err) => {
        if (err) return reject(err);
        resolve({ message: "Product updated successfully" });
      }
    );
  });
};

export const deleteProduct = async (id) => {
  return new Promise((resolve, reject) => {
    db.query("DELETE FROM products WHERE id = ?", [id], (err) => {
      if (err) return reject(err);
      resolve({ message: "Product deleted successfully" });
    });
  });
};
