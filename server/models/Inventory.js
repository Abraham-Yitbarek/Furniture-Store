
import pool from "../config/db.js";

const Inventory = {
  // ============================================================
  // CREATE INVENTORY
  // ============================================================

  async create({
    productVariantId,
    quantity = 0,
    reservedQuantity = 0,
    reorderLevel = 0,
    isActive = true,
  }) {
    const query = `
      INSERT INTO inventory (
        product_variant_id,
        quantity,
        reserved_quantity,
        reorder_level,
        is_active
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id
    `;

    const values = [
      productVariantId,
      quantity,
      reservedQuantity,
      reorderLevel,
      isActive,
    ];

    const { rows } = await pool.query(query, values);

    return this.findById(rows[0].id);
  },

  // ============================================================
  // INVENTORY DETAILS QUERY
  // ============================================================

  async findById(id) {
    const query = `
      SELECT
        i.*,
        pv.product_id,
        pv.sku,
        pv.name AS variant_name,
        pv.color,
        pv.material,
        pv.size,
        pv.width,
        pv.height,
        pv.depth,
        pv.dimension_unit,
        pv.price,
        pv.discount_price,
        pv.image_url,
        pv.is_active AS variant_is_active,
        p.name AS product_name
      FROM inventory i
      INNER JOIN product_variants pv
        ON i.product_variant_id = pv.id
      INNER JOIN products p
        ON pv.product_id = p.id
      WHERE i.id = $1
    `;

    const { rows } = await pool.query(query, [id]);

    return rows[0] || null;
  },

  // ============================================================
  // FIND BY PRODUCT VARIANT
  // ============================================================

  async findByProductVariantId(productVariantId) {
    const query = `
      SELECT
        i.*,
        pv.product_id,
        pv.sku,
        pv.name AS variant_name,
        pv.color,
        pv.material,
        pv.size,
        pv.width,
        pv.height,
        pv.depth,
        pv.dimension_unit,
        pv.price,
        pv.discount_price,
        pv.image_url,
        pv.is_active AS variant_is_active,
        p.name AS product_name
      FROM inventory i
      INNER JOIN product_variants pv
        ON i.product_variant_id = pv.id
      INNER JOIN products p
        ON pv.product_id = p.id
      WHERE i.product_variant_id = $1
    `;

    const { rows } = await pool.query(
      query,
      [productVariantId]
    );

    return rows[0] || null;
  },

  // Controller compatibility
  async findByVariantId(variantId) {
    return this.findByProductVariantId(variantId);
  },

  // ============================================================
  // FIND ALL INVENTORY
  // ============================================================

  async findAll() {
    const query = `
      SELECT
        i.*,
        pv.product_id,
        pv.sku,
        pv.name AS variant_name,
        pv.color,
        pv.material,
        pv.size,
        pv.width,
        pv.height,
        pv.depth,
        pv.dimension_unit,
        pv.price,
        pv.discount_price,
        pv.image_url,
        pv.is_active AS variant_is_active,
        p.name AS product_name
      FROM inventory i
      INNER JOIN product_variants pv
        ON i.product_variant_id = pv.id
      INNER JOIN products p
        ON pv.product_id = p.id
      ORDER BY i.created_at DESC
    `;

    const { rows } = await pool.query(query);

    return rows;
  },

  // ============================================================
  // LOW STOCK
  // ============================================================

  async findLowStock() {
    const query = `
      SELECT
        i.*,
        pv.product_id,
        pv.sku,
        pv.name AS variant_name,
        pv.color,
        pv.material,
        pv.size,
        pv.price,
        pv.image_url,
        p.name AS product_name
      FROM inventory i
      INNER JOIN product_variants pv
        ON i.product_variant_id = pv.id
      INNER JOIN products p
        ON pv.product_id = p.id
      WHERE i.is_active = TRUE
        AND i.quantity <= i.reorder_level
      ORDER BY i.quantity ASC
    `;

    const { rows } = await pool.query(query);

    return rows;
  },

  // ============================================================
  // UPDATE INVENTORY
  // ============================================================

  async update(id, {
    quantity,
    reservedQuantity,
    reorderLevel,
    isActive,
  }) {
    const query = `
      UPDATE inventory
      SET
        quantity = COALESCE($1, quantity),
        reserved_quantity = COALESCE($2, reserved_quantity),
        reorder_level = COALESCE($3, reorder_level),
        is_active = COALESCE($4, is_active),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $5
      RETURNING id
    `;

    const values = [
      quantity ?? null,
      reservedQuantity ?? null,
      reorderLevel ?? null,
      isActive ?? null,
      id,
    ];

    const { rows } = await pool.query(query, values);

    if (!rows[0]) return null;

    return this.findById(id);
  },

  // ============================================================
  // ADD STOCK
  // ============================================================

  async addStock(id, quantity) {
    const query = `
      UPDATE inventory
      SET
        quantity = quantity + $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING id
    `;

    const { rows } = await pool.query(query, [quantity, id]);

    if (!rows[0]) return null;

    return this.findById(id);
  },

  // ============================================================
  // REMOVE STOCK
  // ============================================================

  async removeStock(id, quantity) {
    const query = `
      UPDATE inventory
      SET
        quantity = quantity - $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
        AND quantity - reserved_quantity >= $1
      RETURNING id
    `;

    const { rows } = await pool.query(query, [quantity, id]);

    if (!rows[0]) return null;

    return this.findById(id);
  },

  // ============================================================
  // RESERVE STOCK
  // ============================================================

  async reserveStock(id, quantity) {
    const query = `
      UPDATE inventory
      SET
        reserved_quantity = reserved_quantity + $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
        AND quantity - reserved_quantity >= $1
      RETURNING id
    `;

    const { rows } = await pool.query(query, [quantity, id]);

    if (!rows[0]) return null;

    return this.findById(id);
  },

  // ============================================================
  // RELEASE RESERVED STOCK
  // ============================================================

  async releaseStock(id, quantity) {
    const query = `
      UPDATE inventory
      SET
        reserved_quantity = reserved_quantity - $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
        AND reserved_quantity >= $1
      RETURNING id
    `;

    const { rows } = await pool.query(query, [quantity, id]);

    if (!rows[0]) return null;

    return this.findById(id);
  },

  // ============================================================
  // DELETE INVENTORY
  // ============================================================

  async delete(id) {
    const query = `
      DELETE FROM inventory
      WHERE id = $1
      RETURNING id
    `;

    const { rows } = await pool.query(query, [id]);

    return rows[0] || null;
  },
};

export default Inventory;