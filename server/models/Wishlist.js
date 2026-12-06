
import pool from "../config/db.js";

const Wishlist = {
  // ==========================================
  // CREATE WISHLIST
  // ==========================================

  async create({
    userId,
    name = "My Wishlist",
    isDefault = true,
  }) {
    const query = `
      INSERT INTO wishlists (
        user_id,
        name,
        is_default
      )
      VALUES ($1, $2, $3)
      RETURNING *
    `;

    const { rows } = await pool.query(query, [
      userId,
      name,
      isDefault,
    ]);

    return rows[0] || null;
  },

  // ==========================================
  // FIND WISHLIST BY ID
  // ==========================================

  async findById(id) {
    const query = `
      SELECT *
      FROM wishlists
      WHERE id = $1
      LIMIT 1
    `;

    const { rows } = await pool.query(query, [id]);

    return rows[0] || null;
  },

  // ==========================================
  // FIND ALL USER WISHLISTS
  // ==========================================

  async findByUserId(userId) {
    const query = `
      SELECT *
      FROM wishlists
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;

    const { rows } = await pool.query(query, [userId]);

    return rows;
  },

  // ==========================================
  // FIND DEFAULT WISHLIST
  // ==========================================

  async findDefaultByUserId(userId) {
    const query = `
      SELECT *
      FROM wishlists
      WHERE user_id = $1
        AND is_default = TRUE
      ORDER BY created_at DESC
      LIMIT 1
    `;

    const { rows } = await pool.query(query, [userId]);

    return rows[0] || null;
  },

  // ==========================================
  // ADD ITEM
  // ==========================================

  async addItem(wishlistId, productVariantId) {
    const query = `
      INSERT INTO wishlist_items (
        wishlist_id,
        product_variant_id
      )
      VALUES ($1, $2)
      ON CONFLICT (wishlist_id, product_variant_id)
      DO NOTHING
      RETURNING *
    `;

    const { rows } = await pool.query(query, [
      wishlistId,
      productVariantId,
    ]);

    return rows[0] || null;
  },

  // ==========================================
  // FIND SINGLE WISHLIST ITEM
  // ==========================================

  async findItem(wishlistItemId) {
    const query = `
      SELECT
        wi.*,

        pv.sku,
        pv.name AS variant_name,
        pv.color,
        pv.material,
        pv.size,
        pv.price,
        pv.discount_price,

        -- Variant image: Cart-compatible alias + original alias
        pv.image_url AS variant_image_url,
        pv.image_url AS image_url,

        pv.count_in_stock,
        pv.is_active AS variant_is_active,

        p.id AS product_id,
        p.name AS product_name,
        p.slug AS product_slug,

        -- Product images: Cart-compatible alias + original alias
        p.images AS product_image_url,
        p.images AS images

      FROM wishlist_items wi

      LEFT JOIN product_variants pv
        ON wi.product_variant_id = pv.id

      LEFT JOIN products p
        ON pv.product_id = p.id

      WHERE wi.id = $1
      LIMIT 1
    `;

    const { rows } = await pool.query(query, [
      wishlistItemId,
    ]);

    return rows[0] || null;
  },

  // ==========================================
  // FIND ALL WISHLIST ITEMS
  // ==========================================

  async findItems(wishlistId) {
    const query = `
      SELECT
        wi.id,
        wi.wishlist_id,
        wi.product_variant_id,
        wi.created_at,
        wi.updated_at,

        pv.sku,
        pv.name AS variant_name,
        pv.color,
        pv.material,
        pv.size,
        pv.price,
        pv.discount_price,

        -- Variant image: Cart-compatible alias + original alias
        pv.image_url AS variant_image_url,
        pv.image_url AS image_url,

        pv.count_in_stock,
        pv.is_active AS variant_is_active,

        p.id AS product_id,
        p.name AS product_name,
        p.slug AS product_slug,

        -- Product images: Cart-compatible alias + original alias
        p.images AS product_image_url,
        p.images AS images

      FROM wishlist_items wi

      LEFT JOIN product_variants pv
        ON wi.product_variant_id = pv.id

      LEFT JOIN products p
        ON pv.product_id = p.id

      WHERE wi.wishlist_id = $1

      ORDER BY wi.created_at DESC
    `;

    const { rows } = await pool.query(query, [wishlistId]);

    return rows;
  },

  // ==========================================
  // FIND WISHLIST WITH ITEMS
  // ==========================================

  async findWithItems(wishlistId) {
    const wishlist = await this.findById(wishlistId);

    if (!wishlist) {
      return null;
    }

    const items = await this.findItems(wishlistId);

    return {
      ...wishlist,
      items,
    };
  },

  // ==========================================
  // REMOVE ITEM BY ID
  // ==========================================

  async removeItem(wishlistItemId) {
    const query = `
      DELETE FROM wishlist_items
      WHERE id = $1
      RETURNING *
    `;

    const { rows } = await pool.query(query, [
      wishlistItemId,
    ]);

    return rows[0] || null;
  },

  // ==========================================
  // REMOVE PRODUCT VARIANT
  // ==========================================

  async removeProductVariant(wishlistId, productVariantId) {
    const query = `
      DELETE FROM wishlist_items
      WHERE wishlist_id = $1
        AND product_variant_id = $2
      RETURNING *
    `;

    const { rows } = await pool.query(query, [
      wishlistId,
      productVariantId,
    ]);

    return rows[0] || null;
  },

  // ==========================================
  // CHECK ITEM EXISTS
  // ==========================================

  async hasItem(wishlistId, productVariantId) {
    const query = `
      SELECT id
      FROM wishlist_items
      WHERE wishlist_id = $1
        AND product_variant_id = $2
      LIMIT 1
    `;

    const { rows } = await pool.query(query, [
      wishlistId,
      productVariantId,
    ]);

    return rows.length > 0;
  },

  // ==========================================
  // CLEAR WISHLIST
  // ==========================================

  async clear(wishlistId) {
    await pool.query(
      `
        DELETE FROM wishlist_items
        WHERE wishlist_id = $1
      `,
      [wishlistId]
    );

    return true;
  },

  // ==========================================
  // UPDATE WISHLIST
  // ==========================================

  async update(id, { name, isDefault }) {
    const query = `
      UPDATE wishlists
      SET
        name = COALESCE($2, name),
        is_default = COALESCE($3, is_default),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;

    const { rows } = await pool.query(query, [
      id,
      name ?? null,
      isDefault ?? null,
    ]);

    return rows[0] || null;
  },

  // ==========================================
  // DELETE WISHLIST
  // ==========================================

  async delete(id) {
    const query = `
      DELETE FROM wishlists
      WHERE id = $1
      RETURNING *
    `;

    const { rows } = await pool.query(query, [id]);

    return rows[0] || null;
  },
};

export default Wishlist;