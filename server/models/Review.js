
import pool from "../config/db.js";

const Review = {
  // ============================================================
  // CREATE REVIEW
  // ============================================================
  async create(
    {
      productId,
      userId,
      name,
      rating,
      comment,
    },
    db = pool
  ) {
    const query = `
      INSERT INTO reviews (
        product_id,
        user_id,
        name,
        rating,
        comment
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const { rows } = await db.query(query, [
      productId,
      userId,
      name,
      rating,
      comment,
    ]);

    return rows[0];
  },

  // ============================================================
  // CHECK WHETHER CUSTOMER HAS A DELIVERED PURCHASE
  // ============================================================
  async hasDeliveredPurchase(productId, userId, db = pool) {
    const query = `
      SELECT EXISTS (
        SELECT 1
        FROM orders o
        INNER JOIN order_items oi
          ON oi.order_id = o.id
        LEFT JOIN shipments s
          ON s.order_id = o.id
        WHERE o.user_id = $1
          AND oi.product_id = $2
          AND (
            LOWER(TRIM(o.status)) = 'delivered'
            OR LOWER(TRIM(s.status)) = 'delivered'
          )
      ) AS eligible
    `;

    const { rows } = await db.query(query, [
      userId,
      productId,
    ]);

    return rows[0]?.eligible === true;
  },

  // ============================================================
  // GET DELIVERED PRODUCTS FOR A CUSTOMER
  // Includes whether each product has already been reviewed
  // ============================================================
  async findEligibleProductsByUser(userId) {
    const query = `
      SELECT DISTINCT ON (oi.product_id)
        oi.product_id,
        oi.name AS name,
        oi.image,
        oi.price,
        oi.qty,
        o.id AS order_id,
        COALESCE(s.delivered_at, o.delivered_at) AS delivered_at,

        r.id AS review_id,
        r.rating AS rating,
        r.comment AS comment,
        r.created_at AS review_created_at,
        r.updated_at AS review_updated_at

      FROM orders o

      INNER JOIN order_items oi
        ON oi.order_id = o.id

      LEFT JOIN shipments s
        ON s.order_id = o.id

      LEFT JOIN reviews r
        ON r.product_id = oi.product_id
        AND r.user_id = o.user_id

      WHERE o.user_id = $1
        AND (
          LOWER(TRIM(o.status)) = 'delivered'
          OR LOWER(TRIM(s.status)) = 'delivered'
        )

      ORDER BY
        oi.product_id,
        COALESCE(s.delivered_at, o.delivered_at) DESC NULLS LAST,
        o.id DESC
    `;

    const { rows } = await pool.query(query, [userId]);

    return rows;
  },

  // ============================================================
  // GET REVIEWS BY PRODUCT
  // ============================================================
  async findByProductId(productId) {
    const query = `
      SELECT
        r.id,
        r.product_id,
        r.user_id,
        r.name,
        r.rating,
        r.comment,
        r.created_at,
        r.updated_at,
        u.profile_picture
      FROM reviews r
      LEFT JOIN users u
        ON u.id = r.user_id
      WHERE r.product_id = $1
      ORDER BY r.created_at DESC
    `;

    const { rows } = await pool.query(query, [productId]);

    return rows;
  },

  // ============================================================
  // FIND REVIEW BY PRODUCT AND USER
  // ============================================================
  async findByProductAndUser(productId, userId, db = pool) {
    const query = `
      SELECT *
      FROM reviews
      WHERE product_id = $1
        AND user_id = $2
      LIMIT 1
    `;

    const { rows } = await db.query(query, [
      productId,
      userId,
    ]);

    return rows[0] || null;
  },

  // ============================================================
  // FIND REVIEW BY ID
  // ============================================================
  async findById(id, db = pool) {
    const query = `
      SELECT
        r.*,
        p.name AS product_name,
        u.email AS user_email,
        u.profile_picture
      FROM reviews r
      LEFT JOIN products p
        ON p.id = r.product_id
      LEFT JOIN users u
        ON u.id = r.user_id
      WHERE r.id = $1
    `;

    const { rows } = await db.query(query, [id]);

    return rows[0] || null;
  },

  // ============================================================
  // UPDATE REVIEW
  // ============================================================
  async update(
    id,
    {
      rating,
      comment,
    },
    db = pool
  ) {
    const query = `
      UPDATE reviews
      SET
        rating = $1,
        comment = $2,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $3
      RETURNING *
    `;

    const { rows } = await db.query(query, [
      rating,
      comment,
      id,
    ]);

    return rows[0] || null;
  },

  // ============================================================
  // DELETE REVIEW
  // ============================================================
  async delete(id, db = pool) {
    const query = `
      DELETE FROM reviews
      WHERE id = $1
      RETURNING id, product_id, user_id
    `;

    const { rows } = await db.query(query, [id]);

    return rows[0] || null;
  },

  // ============================================================
  // GET ALL REVIEWS - ADMIN
  // ============================================================
  async findAll() {
    const query = `
      SELECT
        r.*,
        p.name AS product_name,
        u.email AS user_email,
        u.profile_picture
      FROM reviews r
      LEFT JOIN products p
        ON p.id = r.product_id
      LEFT JOIN users u
        ON u.id = r.user_id
      ORDER BY r.created_at DESC
    `;

    const { rows } = await pool.query(query);

    return rows;
  },

  // ============================================================
  // RECALCULATE PRODUCT RATING AND REVIEW COUNT
  // ============================================================
  async updateProductRating(productId, db = pool) {
    const query = `
      UPDATE products
      SET
        rating = COALESCE(
          (
            SELECT ROUND(AVG(rating)::NUMERIC, 1)
            FROM reviews
            WHERE product_id = $1
          ),
          0
        ),

        num_reviews = (
          SELECT COUNT(*)::INTEGER
          FROM reviews
          WHERE product_id = $1
        ),

        updated_at = CURRENT_TIMESTAMP

      WHERE id = $1

      RETURNING
        id,
        rating,
        num_reviews
    `;

    const { rows } = await db.query(query, [productId]);

    return rows[0] || null;
  },
};

export default Review;