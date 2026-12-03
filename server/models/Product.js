
import pool from "../config/db.js";

const Product = {
  // ============================================================
  // Create product
  // ============================================================
  async create({
    name,
    slug,
    description = "",
    categoryId,
    brand = "",
    material = "",
    color = "",
    dimensions = {},
    images = [],
    price,
    discountPrice = 0,
    countInStock = 0,
    rating = 0,
    numReviews = 0,
    isFeatured = false,
    tags = [],
  }) {
    const query = `
      INSERT INTO products (
        name,
        slug,
        description,
        category_id,
        brand,
        material,
        color,
        width,
        height,
        depth,
        dimension_unit,
        images,
        price,
        discount_price,
        count_in_stock,
        rating,
        num_reviews,
        is_featured,
        tags,
        is_deleted,
        deleted_at
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9,
        $10, $11, $12, $13, $14, $15, $16, $17,
        $18, $19, FALSE, NULL
      )
      RETURNING *
    `;

    const values = [
      name.trim(),
      slug.toLowerCase().trim(),
      description ?? "",
      categoryId,
      brand,
      material,
      color,
      dimensions.width ?? null,
      dimensions.height ?? null,
      dimensions.depth ?? null,
      dimensions.unit || "cm",
      images,
      price,
      discountPrice,
      countInStock,
      rating,
      numReviews,
      isFeatured,
      tags,
    ];

    const { rows } = await pool.query(query, values);

    return rows[0];
  },

  // ============================================================
  // Get all active products
  // ============================================================
  async findAll() {
    const query = `
      SELECT *
      FROM products
      WHERE is_deleted = FALSE
      ORDER BY created_at DESC
    `;

    const { rows } = await pool.query(query);

    return rows;
  },

  // ============================================================
  // Find active product by ID
  // ============================================================
  async findById(id) {
    const query = `
      SELECT *
      FROM products
      WHERE id = $1
        AND is_deleted = FALSE
    `;

    const { rows } = await pool.query(query, [id]);

    return rows[0] || null;
  },

  // ============================================================
  // Find active product by slug
  // ============================================================
  async findBySlug(slug) {
    const query = `
      SELECT *
      FROM products
      WHERE slug = $1
        AND is_deleted = FALSE
    `;

    const { rows } = await pool.query(query, [
      slug.toLowerCase().trim(),
    ]);

    return rows[0] || null;
  },

  // ============================================================
  // Find products by category
  // ============================================================
  async findByCategory(categoryId) {
    const query = `
      SELECT *
      FROM products
      WHERE category_id = $1
        AND is_deleted = FALSE
      ORDER BY created_at DESC
    `;

    const { rows } = await pool.query(query, [categoryId]);

    return rows;
  },

  // ============================================================
  // Featured products
  // ============================================================
  async findFeatured() {
    const query = `
      SELECT *
      FROM products
      WHERE is_featured = TRUE
        AND is_deleted = FALSE
      ORDER BY created_at DESC
    `;

    const { rows } = await pool.query(query);

    return rows;
  },

  // ============================================================
  // Search active products
  // ============================================================
  async search(searchTerm) {
    const query = `
      SELECT *
      FROM products
      WHERE is_deleted = FALSE
        AND (
          name ILIKE $1
          OR description ILIKE $1
          OR EXISTS (
            SELECT 1
            FROM unnest(tags) AS tag
            WHERE tag ILIKE $1
          )
        )
      ORDER BY created_at DESC
    `;

    const { rows } = await pool.query(query, [
      `%${searchTerm}%`,
    ]);

    return rows;
  },

  // ============================================================
  // Update product
  // ============================================================
  async update(id, data) {
    const fields = [];
    const values = [];

    const addField = (column, value) => {
      values.push(value);
      fields.push(`${column} = $${values.length}`);
    };

    // Basic product information
    if (data.name !== undefined) {
      addField("name", data.name?.trim());
    }

    if (data.slug !== undefined) {
      addField("slug", data.slug?.toLowerCase().trim());
    }

    if (data.description !== undefined) {
      addField("description", data.description);
    }

    if (data.categoryId !== undefined) {
      addField("category_id", data.categoryId);
    }

    if (data.brand !== undefined) {
      addField("brand", data.brand);
    }

    if (data.material !== undefined) {
      addField("material", data.material);
    }

    if (data.color !== undefined) {
      addField("color", data.color);
    }

    // Product dimensions
    if (data.dimensions !== undefined && data.dimensions !== null) {
      const dimensions = data.dimensions;

      if (dimensions.width !== undefined) {
        addField("width", dimensions.width);
      }

      if (dimensions.height !== undefined) {
        addField("height", dimensions.height);
      }

      if (dimensions.depth !== undefined) {
        addField("depth", dimensions.depth);
      }

      if (dimensions.unit !== undefined) {
        addField("dimension_unit", dimensions.unit);
      }
    }

    // Product images
    if (data.images !== undefined) {
      addField("images", data.images);
    }

    // Pricing
    if (data.price !== undefined) {
      addField("price", data.price);
    }

    if (data.discountPrice !== undefined) {
      addField("discount_price", data.discountPrice);
    }

    // Inventory
    if (data.countInStock !== undefined) {
      addField("count_in_stock", data.countInStock);
    }

    // Reviews
    if (data.rating !== undefined) {
      addField("rating", data.rating);
    }

    if (data.numReviews !== undefined) {
      addField("num_reviews", data.numReviews);
    }

    // Product visibility and tags
    if (data.isFeatured !== undefined) {
      addField("is_featured", data.isFeatured);
    }

    if (data.tags !== undefined) {
      addField("tags", data.tags);
    }

    // No fields to update
    if (fields.length === 0) {
      return this.findById(id);
    }

    fields.push("updated_at = CURRENT_TIMESTAMP");

    values.push(id);

    const query = `
      UPDATE products
      SET ${fields.join(", ")}
      WHERE id = $${values.length}
        AND is_deleted = FALSE
      RETURNING *
    `;

    const { rows } = await pool.query(query, values);

    return rows[0] || null;
  },

  // ============================================================
  // Soft delete product
  // ============================================================
  async delete(id) {
    const query = `
      UPDATE products
      SET
        is_deleted = TRUE,
        deleted_at = CURRENT_TIMESTAMP,
        is_featured = FALSE,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
        AND is_deleted = FALSE
      RETURNING id
    `;

    const { rows } = await pool.query(query, [id]);

    return rows[0] || null;
  },
};

export default Product;