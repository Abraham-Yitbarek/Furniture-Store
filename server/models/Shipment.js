
import pool from "../config/db.js";

const Shipment = {
  // ============================================================
  // Create shipment
  // ============================================================
  async create({
    orderId,
    trackingNumber = null,
    carrier = null,
    status = "pending",
    shippingMethod = null,
    estimatedDeliveryDate = null,
    shippedAt = null,
    deliveredAt = null,
    recipientName = null,
    recipientPhone = null,
    shippingAddressLine1 = null,
    shippingAddressLine2 = null,
    shippingCity = null,
    shippingRegion = null,
    shippingPostalCode = null,
    shippingCountry = null,
    notes = null,
  }) {
    const query = `
      INSERT INTO shipments (
        order_id,
        tracking_number,
        carrier,
        status,
        shipping_method,
        estimated_delivery_date,
        shipped_at,
        delivered_at,
        recipient_name,
        recipient_phone,
        shipping_address_line1,
        shipping_address_line2,
        shipping_city,
        shipping_region,
        shipping_postal_code,
        shipping_country,
        notes
      )
      VALUES (
        $1, $2, $3, $4::varchar, $5,
        $6,
        CASE
          WHEN LOWER($4::varchar) IN ('shipped', 'in_transit', 'delivered')
          THEN COALESCE($7, CURRENT_TIMESTAMP)
          ELSE $7
        END,
        CASE
          WHEN LOWER($4::varchar) = 'delivered'
          THEN COALESCE($8, CURRENT_TIMESTAMP)
          ELSE $8
        END,
        $9, $10, $11, $12, $13, $14, $15, $16, $17
      )
      RETURNING *
    `;

    const values = [
      orderId,
      trackingNumber,
      carrier,
      status,
      shippingMethod,
      estimatedDeliveryDate,
      shippedAt,
      deliveredAt,
      recipientName,
      recipientPhone,
      shippingAddressLine1,
      shippingAddressLine2,
      shippingCity,
      shippingRegion,
      shippingPostalCode,
      shippingCountry,
      notes,
    ];

    const { rows } = await pool.query(query, values);

    return rows[0];
  },

  // ============================================================
  // Find shipment by ID
  // ============================================================
  async findById(id) {
    const query = `
      SELECT *
      FROM shipments
      WHERE id = $1
    `;

    const { rows } = await pool.query(query, [id]);

    return rows[0] || null;
  },

  // ============================================================
  // Find shipments by order ID
  // Returns an array
  // ============================================================
  async findByOrderId(orderId) {
    const query = `
      SELECT *
      FROM shipments
      WHERE order_id = $1
      ORDER BY created_at DESC
    `;

    const { rows } = await pool.query(query, [orderId]);

    return rows;
  },

  // ============================================================
  // Find shipment by tracking number
  // ============================================================
  async findByTrackingNumber(trackingNumber) {
    const query = `
      SELECT *
      FROM shipments
      WHERE tracking_number = $1
      LIMIT 1
    `;

    const { rows } = await pool.query(query, [trackingNumber]);

    return rows[0] || null;
  },

  // ============================================================
  // Get all shipments
  // ============================================================
  async findAll() {
    const query = `
      SELECT *
      FROM shipments
      ORDER BY created_at DESC
    `;

    const { rows } = await pool.query(query);

    return rows;
  },

  // ============================================================
  // Update shipment
  // Automatically maintain shipment timestamps
  // ============================================================
  async update(id, {
    trackingNumber,
    carrier,
    status,
    shippingMethod,
    estimatedDeliveryDate,
    shippedAt,
    deliveredAt,
    recipientName,
    recipientPhone,
    shippingAddressLine1,
    shippingAddressLine2,
    shippingCity,
    shippingRegion,
    shippingPostalCode,
    shippingCountry,
    notes,
  }) {
    const query = `
      UPDATE shipments
      SET
        tracking_number = COALESCE($1, tracking_number),
        carrier = COALESCE($2, carrier),
        status = COALESCE($3::varchar, status),
        shipping_method = COALESCE($4, shipping_method),
        estimated_delivery_date = COALESCE($5, estimated_delivery_date),

        shipped_at = COALESCE(
          $6,
          CASE
            WHEN LOWER(COALESCE($3::varchar, status::varchar))
              IN ('shipped', 'in_transit', 'delivered')
            THEN COALESCE(shipped_at, CURRENT_TIMESTAMP)
            ELSE shipped_at
          END
        ),

        delivered_at = COALESCE(
          $7,
          CASE
            WHEN LOWER(COALESCE($3::varchar, status::varchar)) = 'delivered'
            THEN COALESCE(delivered_at, CURRENT_TIMESTAMP)
            ELSE delivered_at
          END
        ),

        recipient_name = COALESCE($8, recipient_name),
        recipient_phone = COALESCE($9, recipient_phone),
        shipping_address_line1 = COALESCE($10, shipping_address_line1),
        shipping_address_line2 = COALESCE($11, shipping_address_line2),
        shipping_city = COALESCE($12, shipping_city),
        shipping_region = COALESCE($13, shipping_region),
        shipping_postal_code = COALESCE($14, shipping_postal_code),
        shipping_country = COALESCE($15, shipping_country),
        notes = COALESCE($16, notes),

        updated_at = CURRENT_TIMESTAMP
      WHERE id = $17
      RETURNING *
    `;

    const values = [
      trackingNumber ?? null,
      carrier ?? null,
      status ?? null,
      shippingMethod ?? null,
      estimatedDeliveryDate ?? null,
      shippedAt ?? null,
      deliveredAt ?? null,
      recipientName ?? null,
      recipientPhone ?? null,
      shippingAddressLine1 ?? null,
      shippingAddressLine2 ?? null,
      shippingCity ?? null,
      shippingRegion ?? null,
      shippingPostalCode ?? null,
      shippingCountry ?? null,
      notes ?? null,
      id,
    ];

    const { rows } = await pool.query(query, values);

    return rows[0] || null;
  },

  // ============================================================
  // Update shipment status
  // ============================================================
  async updateStatus(id, status) {
    const query = `
      UPDATE shipments
      SET
        status = $1::varchar,

        shipped_at = CASE
          WHEN LOWER($1::varchar) IN ('shipped', 'in_transit', 'delivered')
          THEN COALESCE(shipped_at, CURRENT_TIMESTAMP)
          ELSE shipped_at
        END,

        delivered_at = CASE
          WHEN LOWER($1::varchar) = 'delivered'
          THEN COALESCE(delivered_at, CURRENT_TIMESTAMP)
          ELSE delivered_at
        END,

        updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const { rows } = await pool.query(query, [status, id]);

    return rows[0] || null;
  },

  // ============================================================
  // Mark shipment as shipped
  // ============================================================
  async markAsShipped(id) {
    const query = `
      UPDATE shipments
      SET
        status = 'shipped',
        shipped_at = COALESCE(shipped_at, CURRENT_TIMESTAMP),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;

    const { rows } = await pool.query(query, [id]);

    return rows[0] || null;
  },

  // ============================================================
  // Mark shipment as delivered
  // ============================================================
  async markAsDelivered(id) {
    const query = `
      UPDATE shipments
      SET
        status = 'delivered',
        shipped_at = COALESCE(shipped_at, CURRENT_TIMESTAMP),
        delivered_at = COALESCE(delivered_at, CURRENT_TIMESTAMP),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;

    const { rows } = await pool.query(query, [id]);

    return rows[0] || null;
  },

  // ============================================================
  // Delete shipment
  // ============================================================
  async delete(id) {
    const query = `
      DELETE FROM shipments
      WHERE id = $1
      RETURNING id
    `;

    const { rows } = await pool.query(query, [id]);

    return rows[0] || null;
  },
};

export default Shipment;