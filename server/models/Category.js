
import pool from "../config/db.js";

const Category = {
  // ============================================================
  // Create category
  // ============================================================
  async create({
    name,
    slug,
    description = "",
    image = "",
  }) {
    const query = `
      INSERT INTO categories (
        name,
        slug,
        description,
        image
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [
      name.trim(),
      slug.toLowerCase().trim(),
      description,
      image,
    ];

    const { rows } = await pool.query(query, values);

    return rows[0];
  },

  // ============================================================
  // Get all categories with product counts
  // ============================================================
  async findAll() {
    const query = `
      SELECT
        c.*,
        COUNT(p.id)::INTEGER AS product_count
      FROM categories c
      LEFT JOIN products p
        ON p.category_id = c.id
        AND p.is_deleted = FALSE
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `;

    const { rows } = await pool.query(query);

    return rows;
  },

  // ============================================================
  // Find category by ID
  // ============================================================
  async findById(id) {
    const query = `
      SELECT
        c.*,
        COUNT(p.id)::INTEGER AS product_count
      FROM categories c
      LEFT JOIN products p
        ON p.category_id = c.id
        AND p.is_deleted = FALSE
      WHERE c.id = $1
      GROUP BY c.id
    `;

    const { rows } = await pool.query(query, [id]);

    return rows[0] || null;
  },

  // ============================================================
  // Find category by slug
  // ============================================================
  async findBySlug(slug) {
    const query = `
      SELECT *
      FROM categories
      WHERE slug = $1
    `;

    const { rows } = await pool.query(query, [
      slug.toLowerCase().trim(),
    ]);

    return rows[0] || null;
  },

  // ============================================================
  // Count active products in a category
  // ============================================================
  async countProducts(id) {
    const query = `
      SELECT COUNT(*)::INTEGER AS product_count
      FROM products
      WHERE category_id = $1
        AND is_deleted = FALSE
    `;

    const { rows } = await pool.query(query, [id]);

    return rows[0]?.product_count || 0;
  },

  // ============================================================
  // Update category
  // ============================================================
  async update(id, {
    name,
    slug,
    description,
    image,
  }) {
    const query = `
      UPDATE categories
      SET
        name = COALESCE($1, name),
        slug = COALESCE($2, slug),
        description = COALESCE($3, description),
        image = COALESCE($4, image),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $5
      RETURNING *
    `;

    const values = [
      name !== undefined ? name.trim() : null,
      slug !== undefined ? slug.toLowerCase().trim() : null,
      description !== undefined ? description : null,
      image !== undefined ? image : null,
      id,
    ];

    const { rows } = await pool.query(query, values);

    return rows[0] || null;
  },

  // ============================================================
  // Delete category only when it has no active products
  // ============================================================
  async delete(id) {
    const query = `
      DELETE FROM categories c
      WHERE c.id = $1
        AND NOT EXISTS (
          SELECT 1
          FROM products p
          WHERE p.category_id = c.id
            AND p.is_deleted = FALSE
        )
      RETURNING c.id
    `;

    const { rows } = await pool.query(query, [id]);

    return rows[0] || null;
  },
};

export default Category;