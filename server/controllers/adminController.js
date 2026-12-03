import pool from "../config/db.js";

export const getDashboard = async (req, res) => {
  try {
    const statsQuery = `
      SELECT
        (SELECT COUNT(*) FROM users WHERE is_admin = FALSE) AS customers,
        (SELECT COUNT(*) FROM products) AS products,
        (SELECT COUNT(*) FROM orders) AS orders,
        (
          SELECT COALESCE(SUM(total_price), 0)
          FROM orders
          WHERE status != 'Cancelled'
        ) AS revenue
    `;

    const revenueQuery = `
      SELECT
        TO_CHAR(DATE_TRUNC('month', created_at), 'Mon') AS month,
        EXTRACT(MONTH FROM created_at)::INTEGER AS month_number,
        COALESCE(SUM(total_price), 0) AS revenue,
        COUNT(*) AS orders
      FROM orders
      WHERE
        status != 'Cancelled'
        AND created_at >= DATE_TRUNC('year', CURRENT_DATE)
      GROUP BY
        DATE_TRUNC('month', created_at),
        EXTRACT(MONTH FROM created_at)
      ORDER BY month_number
    `;

    const orderStatusQuery = `
      SELECT
        status AS name,
        COUNT(*)::INTEGER AS value
      FROM orders
      GROUP BY status
      ORDER BY value DESC
    `;

    const categorySalesQuery = `
      SELECT
        COALESCE(c.name, 'Uncategorized') AS name,
        COALESCE(SUM(oi.price * oi.qty), 0) AS value
      FROM order_items oi
      INNER JOIN orders o
        ON o.id = oi.order_id
      LEFT JOIN products p
        ON p.id = oi.product_id
      LEFT JOIN categories c
        ON c.id = p.category_id
      WHERE o.status != 'Cancelled'
      GROUP BY c.id, c.name
      ORDER BY value DESC
    `;

    const inventoryQuery = `
      SELECT
        COUNT(*)::INTEGER AS total,
        COUNT(*) FILTER (
          WHERE is_active = TRUE
            AND quantity > reorder_level
        )::INTEGER AS healthy,
        COUNT(*) FILTER (
          WHERE is_active = TRUE
            AND quantity <= reorder_level
            AND quantity > 0
        )::INTEGER AS low_stock,
        COUNT(*) FILTER (
          WHERE is_active = TRUE
            AND quantity <= 0
        )::INTEGER AS out_of_stock
      FROM inventory
    `;

    const recentOrdersQuery = `
      SELECT
        o.id,
        CONCAT(
          COALESCE(u.first_name, ''),
          ' ',
          COALESCE(u.last_name, '')
        ) AS customer,
        oi.name AS product,
        o.total_price AS amount,
        o.status,
        o.created_at
      FROM orders o
      LEFT JOIN users u
        ON u.id = o.user_id
      LEFT JOIN LATERAL (
        SELECT name
        FROM order_items
        WHERE order_id = o.id
        ORDER BY id
        LIMIT 1
      ) oi ON TRUE
      ORDER BY o.created_at DESC
      LIMIT 10
    `;

    const activityQuery = `
      SELECT
        'order' AS type,
        CONCAT('Order #', o.id) AS title,
        CONCAT(
          'New ',
          LOWER(COALESCE(o.status, 'order')),
          ' order received'
        ) AS description,
        o.created_at
      FROM orders o

      UNION ALL

      SELECT
        'customer' AS type,
        'New customer registered' AS title,
        CONCAT(
          COALESCE(u.first_name, ''),
          ' ',
          COALESCE(u.last_name, ''),
          ' created an account'
        ) AS description,
        u.created_at
      FROM users u
      WHERE u.is_admin = FALSE

      UNION ALL

      SELECT
        'product' AS type,
        'New product added' AS title,
        CONCAT(
          'Product ',
          p.name,
          ' was added to the catalog'
        ) AS description,
        p.created_at
      FROM products p

      UNION ALL

      SELECT
        'inventory' AS type,
        'Inventory updated' AS title,
        'Inventory record was updated' AS description,
        i.updated_at AS created_at
      FROM inventory i

      ORDER BY created_at DESC
      LIMIT 10
    `;

    const [
      statsResult,
      revenueResult,
      orderStatusResult,
      categorySalesResult,
      inventoryResult,
      recentOrdersResult,
      activityResult,
    ] = await Promise.all([
      pool.query(statsQuery),
      pool.query(revenueQuery),
      pool.query(orderStatusQuery),
      pool.query(categorySalesQuery),
      pool.query(inventoryQuery),
      pool.query(recentOrdersQuery),
      pool.query(activityQuery),
    ]);

    const stats = statsResult.rows[0];
    const inventory = inventoryResult.rows[0];
    const inventoryTotal = Number(inventory.total || 0);

    const inventoryHealth = {
      total: inventoryTotal,
      healthy: Number(inventory.healthy || 0),
      lowStock: Number(inventory.low_stock || 0),
      outOfStock: Number(inventory.out_of_stock || 0),
      healthyPercentage:
        inventoryTotal > 0
          ? Math.round(
              (Number(inventory.healthy || 0) / inventoryTotal) * 100
            )
          : 0,
      lowStockPercentage:
        inventoryTotal > 0
          ? Math.round(
              (Number(inventory.low_stock || 0) / inventoryTotal) * 100
            )
          : 0,
      outOfStockPercentage:
        inventoryTotal > 0
          ? Math.round(
              (Number(inventory.out_of_stock || 0) / inventoryTotal) * 100
            )
          : 0,
    };

    res.status(200).json({
      success: true,
      stats: {
        customers: Number(stats.customers || 0),
        products: Number(stats.products || 0),
        orders: Number(stats.orders || 0),
        revenue: Number(stats.revenue || 0),
      },
      revenue: revenueResult.rows.map((row) => ({
        month: row.month,
        monthNumber: Number(row.month_number),
        revenue: Number(row.revenue),
        orders: Number(row.orders),
      })),
      orderStatus: orderStatusResult.rows.map((row) => ({
        name: row.name,
        value: Number(row.value),
      })),
      categorySales: categorySalesResult.rows.map((row) => ({
        name: row.name,
        value: Number(row.value),
      })),
      inventory: inventoryHealth,
      recentOrders: recentOrdersResult.rows.map((row) => ({
        id: row.id,
        customer: row.customer?.trim() || "Guest",
        product: row.product || "Multiple products",
        amount: Number(row.amount || 0),
        status: row.status,
        createdAt: row.created_at,
      })),
      recentActivity: activityResult.rows.map((row) => ({
        type: row.type,
        title: row.title,
        description: row.description,
        createdAt: row.created_at,
      })),
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load admin dashboard data",
    });
  }
};