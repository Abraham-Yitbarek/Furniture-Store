
import pool from "../config/db.js";

const Cart = {
  // ============================================================
  // Create cart
  // ============================================================
  async create(userId) {
    const query = `
      INSERT INTO carts (user_id)
      VALUES ($1)
      RETURNING *
    `;

    const { rows } = await pool.query(query, [userId]);
    return rows[0];
  },

  // ============================================================
  // Find cart
  // ============================================================
  async findById(id) {
    const query = `
      SELECT *
      FROM carts
      WHERE id = $1
    `;

    const { rows } = await pool.query(query, [id]);
    return rows[0] || null;
  },

  async findActiveByUserId(userId) {
    const query = `
      SELECT *
      FROM carts
      WHERE user_id = $1
        AND status = 'active'
      ORDER BY created_at DESC
      LIMIT 1
    `;

    const { rows } = await pool.query(query, [userId]);
    return rows[0] || null;
  },

  async findByUserId(userId) {
    const query = `
      SELECT *
      FROM carts
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;

    const { rows } = await pool.query(query, [userId]);
    return rows;
  },

  // ============================================================
  // Find cart with items
  // ============================================================
  async findWithItems(cartId) {
    const cartQuery = `
      SELECT *
      FROM carts
      WHERE id = $1
    `;

    const { rows: cartRows } = await pool.query(
      cartQuery,
      [cartId]
    );

    if (cartRows.length === 0) {
      return null;
    }

    const itemsQuery = `
      SELECT
        ci.*,
        pv.name AS variant_name,
        pv.sku,
        pv.color,
        pv.material,
        pv.size,
        pv.count_in_stock,
        pv.is_active AS variant_is_active,
        pv.image_url AS variant_image_url,
        p.id AS product_id,
        p.name AS product_name,
        p.slug AS product_slug,
        p.images AS product_image_url
      FROM cart_items ci
      JOIN product_variants pv
        ON pv.id = ci.product_variant_id
      JOIN products p
        ON p.id = pv.product_id
      WHERE ci.cart_id = $1
      ORDER BY ci.created_at ASC
    `;

    const { rows: itemRows } = await pool.query(
      itemsQuery,
      [cartId]
    );

    return {
      ...cartRows[0],
      items: itemRows,
    };
  },

  // ============================================================
  // Add item using database price and stock
  // ============================================================
  async addItem({
    cartId,
    productVariantId,
    quantity = 1,
  }) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Lock the variant so simultaneous cart requests
      // cannot exceed its available stock.
      const variantQuery = `
        SELECT
          id,
          price,
          discount_price,
          count_in_stock,
          is_active
        FROM product_variants
        WHERE id = $1
        FOR UPDATE
      `;

      const { rows: variantRows } = await client.query(
        variantQuery,
        [productVariantId]
      );

      if (variantRows.length === 0) {
        const error = new Error("Product variant not found");
        error.code = "VARIANT_NOT_FOUND";
        throw error;
      }

      const variant = variantRows[0];

      if (!variant.is_active) {
        const error = new Error("This product variant is unavailable");
        error.code = "VARIANT_INACTIVE";
        throw error;
      }

      const stock = Number(variant.count_in_stock);

      if (!Number.isFinite(stock) || stock < 0) {
        throw new Error("Invalid stock value for product variant");
      }

      const existingQuery = `
        SELECT quantity
        FROM cart_items
        WHERE cart_id = $1
          AND product_variant_id = $2
        FOR UPDATE
      `;

      const { rows: existingRows } = await client.query(
        existingQuery,
        [cartId, productVariantId]
      );

      const existingQuantity = existingRows.length
        ? Number(existingRows[0].quantity)
        : 0;

      if (existingQuantity + quantity > stock) {
        const error = new Error(
          `Only ${Math.max(0, stock - existingQuantity)} more item(s) available`
        );
        error.code = "INSUFFICIENT_STOCK";
        throw error;
      }

      const regularPrice = Number(variant.price);
      const discountPrice = Number(variant.discount_price || 0);

      if (!Number.isFinite(regularPrice) || regularPrice < 0) {
        throw new Error("Invalid product variant price");
      }

      const unitPrice =
        discountPrice > 0 && discountPrice < regularPrice
          ? discountPrice
          : regularPrice;

      const insertQuery = `
        INSERT INTO cart_items (
          cart_id,
          product_variant_id,
          quantity,
          unit_price
        )
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (cart_id, product_variant_id)
        DO UPDATE SET
          quantity = cart_items.quantity + EXCLUDED.quantity,
          unit_price = EXCLUDED.unit_price,
          updated_at = CURRENT_TIMESTAMP
        RETURNING *
      `;

      const { rows } = await client.query(insertQuery, [
        cartId,
        productVariantId,
        quantity,
        unitPrice,
      ]);

      await client.query("COMMIT");

      return rows[0];
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },

  // ============================================================
  // Find cart item
  // ============================================================
  async findItem(cartItemId) {
    const query = `
      SELECT *
      FROM cart_items
      WHERE id = $1
    `;

    const { rows } = await pool.query(query, [cartItemId]);
    return rows[0] || null;
  },

  // ============================================================
  // Update quantity with stock validation
  // ============================================================
  async updateItemQuantity(cartItemId, quantity) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const itemQuery = `
        SELECT
          id,
          product_variant_id
        FROM cart_items
        WHERE id = $1
        FOR UPDATE
      `;

      const { rows: itemRows } = await client.query(
        itemQuery,
        [cartItemId]
      );

      if (itemRows.length === 0) {
        const error = new Error("Cart item not found");
        error.code = "CART_ITEM_NOT_FOUND";
        throw error;
      }

      const variantQuery = `
        SELECT
          id,
          price,
          discount_price,
          count_in_stock,
          is_active
        FROM product_variants
        WHERE id = $1
        FOR UPDATE
      `;

      const { rows: variantRows } = await client.query(
        variantQuery,
        [itemRows[0].product_variant_id]
      );

      if (variantRows.length === 0) {
        const error = new Error("Product variant not found");
        error.code = "VARIANT_NOT_FOUND";
        throw error;
      }

      const variant = variantRows[0];

      if (!variant.is_active) {
        const error = new Error("This product variant is unavailable");
        error.code = "VARIANT_INACTIVE";
        throw error;
      }

      const stock = Number(variant.count_in_stock);

      if (quantity > stock) {
        const error = new Error(
          `Only ${stock} item(s) available`
        );
        error.code = "INSUFFICIENT_STOCK";
        throw error;
      }

      const regularPrice = Number(variant.price);
      const discountPrice = Number(variant.discount_price || 0);

      const unitPrice =
        discountPrice > 0 && discountPrice < regularPrice
          ? discountPrice
          : regularPrice;

      const updateQuery = `
        UPDATE cart_items
        SET
          quantity = $1,
          unit_price = $2,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING *
      `;

      const { rows } = await client.query(updateQuery, [
        quantity,
        unitPrice,
        cartItemId,
      ]);

      await client.query("COMMIT");

      return rows[0] || null;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },

  // ============================================================
  // Remove item
  // ============================================================
  async removeItem(cartItemId) {
    const query = `
      DELETE FROM cart_items
      WHERE id = $1
      RETURNING *
    `;

    const { rows } = await pool.query(query, [cartItemId]);
    return rows[0] || null;
  },

  // ============================================================
  // Clear cart
  // ============================================================
  async clear(cartId) {
    const query = `
      DELETE FROM cart_items
      WHERE cart_id = $1
    `;

    await pool.query(query, [cartId]);
    return true;
  },

  // ============================================================
  // Update cart status
  // ============================================================
  async updateStatus(cartId, status) {
    const query = `
      UPDATE carts
      SET
        status = $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const { rows } = await pool.query(query, [
      status,
      cartId,
    ]);

    return rows[0] || null;
  },

  // ============================================================
  // Delete cart
  // ============================================================
  async delete(cartId) {
    const query = `
      DELETE FROM carts
      WHERE id = $1
      RETURNING id
    `;

    const { rows } = await pool.query(query, [cartId]);
    return rows[0] || null;
  },
};

export default Cart;