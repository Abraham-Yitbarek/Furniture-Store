
import asyncHandler from "express-async-handler";

import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import Shipment from "../models/Shipment.js";

// ============================================================
// HELPERS
// ============================================================

const getId = (value) => {
  const id = Number(value);

  return Number.isInteger(id) && id > 0 ? id : null;
};

const handleError = (
  res,
  error,
  message = "Something went wrong"
) => {
  console.error(error);

  if (error.code === "23503") {
    return res.status(400).json({
      message: "Invalid related resource",
    });
  }

  if (error.code === "23505") {
    return res.status(400).json({
      message: "Resource already exists",
    });
  }

  return res.status(500).json({
    message,
    error: error.message,
  });
};

const getShipmentFields = (body = {}) => {
  const allowedFields = [
    "trackingNumber",
    "carrier",
    "status",
    "shippingMethod",
    "estimatedDeliveryDate",
    "shippedAt",
    "deliveredAt",
    "recipientName",
    "recipientPhone",
    "shippingAddressLine1",
    "shippingAddressLine2",
    "shippingCity",
    "shippingRegion",
    "shippingPostalCode",
    "shippingCountry",
    "notes",
  ];

  return Object.fromEntries(
    allowedFields
      .filter((field) => body[field] !== undefined)
      .map((field) => [field, body[field]])
  );
};

// ============================================================
// ORDERS
// ============================================================

// GET /api/orders
// Private - Get logged-in customer's orders
export const getOrders = asyncHandler(async (req, res) => {
  try {
    const orders = await Order.findByUser(req.user.id);

    return res.status(200).json(orders);
  } catch (error) {
    return handleError(
      res,
      error,
      "Failed to fetch orders"
    );
  }
});

// GET /api/orders/admin
// Private/Admin
export const getAdminOrders = asyncHandler(async (req, res) => {
  try {
    const orders = await Order.findAll();

    return res.status(200).json(orders);
  } catch (error) {
    return handleError(
      res,
      error,
      "Failed to fetch admin orders"
    );
  }
});

// GET /api/orders/:id
// Private
export const getOrderById = asyncHandler(async (req, res) => {
  const id = getId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "Invalid order ID",
    });
  }

  try {
    const order = await Order.findWithItems(id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (
      !req.user.is_admin &&
      Number(order.user_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        message: "Not authorized to access this order",
      });
    }

    return res.status(200).json(order);
  } catch (error) {
    return handleError(
      res,
      error,
      "Failed to fetch order"
    );
  }
});

// POST /api/orders
// Private
export const createOrder = asyncHandler(async (req, res) => {
  const {
    items,
    shippingAddress,
    paymentMethod,
    subtotal,
    itemsPrice,
    shippingPrice = 0,
    taxPrice = 0,
    totalPrice,
  } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      message: "Order must contain at least one item",
    });
  }

  if (!shippingAddress) {
    return res.status(400).json({
      message: "Shipping address is required",
    });
  }

  try {
    const order = await Order.create({
      userId: req.user.id,
      items,
      shippingAddress,
      paymentMethod,
      itemsPrice: itemsPrice ?? subtotal ?? 0,
      shippingPrice,
      taxPrice,
      totalPrice,
    });

    return res.status(201).json(order);
  } catch (error) {
    return handleError(
      res,
      error,
      "Failed to create order"
    );
  }
});

// PUT /api/orders/:id/status
// Private/Admin
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const id = getId(req.params.id);
  const { status } = req.body;

  if (!id) {
    return res.status(400).json({
      message: "Invalid order ID",
    });
  }

  if (!status) {
    return res.status(400).json({
      message: "Order status is required",
    });
  }

  try {
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    const updatedOrder = await Order.updateStatus(id, status);

    if (!updatedOrder) {
      return res.status(400).json({
        message: "Order status could not be updated",
      });
    }

    return res.status(200).json(updatedOrder);
  } catch (error) {
    return handleError(
      res,
      error,
      "Failed to update order status"
    );
  }
});

// PUT /api/orders/:id/cancel
// Private
export const cancelOrder = asyncHandler(async (req, res) => {
  const id = getId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "Invalid order ID",
    });
  }

  try {
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (
      !req.user.is_admin &&
      Number(order.user_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        message: "Not authorized to cancel this order",
      });
    }

    const currentStatus = String(order.status || "")
      .trim()
      .toLowerCase();

    if (!["pending", "processing"].includes(currentStatus)) {
      return res.status(400).json({
        message: `Cannot cancel an order with status: ${order.status}`,
      });
    }

    const updatedOrder = await Order.updateStatus(
      id,
      "Cancelled"
    );

    if (!updatedOrder) {
      return res.status(400).json({
        message: "Order could not be cancelled",
      });
    }

    return res.status(200).json({
      message: "Order cancelled successfully",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("CANCEL ORDER ERROR:", error);

    return res.status(500).json({
      message: "Failed to cancel order",
      error: error.message,
      code: error.code,
      detail: error.detail,
      constraint: error.constraint,
    });
  }
});

// ============================================================
// ORDER ITEMS
// ============================================================

// GET /api/orders/:orderId/items
// Private
export const getOrderItems = asyncHandler(async (req, res) => {
  const orderId = getId(req.params.orderId);

  if (!orderId) {
    return res.status(400).json({
      message: "Invalid order ID",
    });
  }

  try {
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (
      !req.user.is_admin &&
      Number(order.user_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        message: "Not authorized to access this order",
      });
    }

    const items = await Order.findItems(orderId);

    return res.status(200).json(items);
  } catch (error) {
    return handleError(
      res,
      error,
      "Failed to fetch order items"
    );
  }
});

// ============================================================
// PAYMENTS
// ============================================================

// GET /api/orders/:orderId/payment
// Private
export const getPayment = asyncHandler(async (req, res) => {
  const orderId = getId(req.params.orderId);

  if (!orderId) {
    return res.status(400).json({
      message: "Invalid order ID",
    });
  }

  try {
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (
      !req.user.is_admin &&
      Number(order.user_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        message: "Not authorized to access this payment",
      });
    }

    const payment = await Payment.findByOrderId(orderId);

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found",
      });
    }

    return res.status(200).json(payment);
  } catch (error) {
    return handleError(
      res,
      error,
      "Failed to fetch payment"
    );
  }
});

// POST /api/orders/:orderId/payment
// Private
export const createPayment = asyncHandler(async (req, res) => {
  const orderId = getId(req.params.orderId);

  if (!orderId) {
    return res.status(400).json({
      message: "Invalid order ID",
    });
  }

  const {
    paymentMethod,
    amount,
    transactionId,
  } = req.body;

  if (!paymentMethod) {
    return res.status(400).json({
      message: "Payment method is required",
    });
  }

  if (amount === undefined || amount === null) {
    return res.status(400).json({
      message: "Payment amount is required",
    });
  }

  try {
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (
      !req.user.is_admin &&
      Number(order.user_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        message: "Not authorized to make payment for this order",
      });
    }

    const existingPayment = await Payment.findByOrderId(orderId);

    if (existingPayment) {
      return res.status(400).json({
        message: "Payment already exists for this order",
      });
    }

    const payment = await Payment.create({
      orderId,
      paymentMethod,
      amount,
      transactionId,
    });

    return res.status(201).json(payment);
  } catch (error) {
    return handleError(
      res,
      error,
      "Failed to create payment"
    );
  }
});

// PUT /api/orders/:orderId/payment
// Private/Admin
export const updatePayment = asyncHandler(async (req, res) => {
  const orderId = getId(req.params.orderId);

  if (!orderId) {
    return res.status(400).json({
      message: "Invalid order ID",
    });
  }

  const {
    status,
    transactionId,
  } = req.body;

  try {
    const payment = await Payment.findByOrderId(orderId);

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found",
      });
    }

    const updatedPayment = await Payment.update(payment.id, {
      status,
      transactionId,
    });

    return res.status(200).json(updatedPayment);
  } catch (error) {
    return handleError(
      res,
      error,
      "Failed to update payment"
    );
  }
});

// ============================================================
// SHIPMENTS
// ============================================================

// GET /api/orders/:orderId/shipment
// Private
export const getShipment = asyncHandler(async (req, res) => {
  const orderId = getId(req.params.orderId);

  if (!orderId) {
    return res.status(400).json({
      message: "Invalid order ID",
    });
  }

  try {
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (
      !req.user.is_admin &&
      Number(order.user_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        message: "Not authorized to access this shipment",
      });
    }

    const shipments = await Shipment.findByOrderId(orderId);
    const shipment = shipments[0] || null;

    if (!shipment) {
      return res.status(404).json({
        message: "Shipment not found",
      });
    }

    return res.status(200).json(shipment);
  } catch (error) {
    return handleError(
      res,
      error,
      "Failed to fetch shipment"
    );
  }
});

// POST /api/orders/:orderId/shipment
// Private/Admin
export const createShipment = asyncHandler(async (req, res) => {
  const orderId = getId(req.params.orderId);

  if (!orderId) {
    return res.status(400).json({
      message: "Invalid order ID",
    });
  }

  try {
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    const existingShipments = await Shipment.findByOrderId(orderId);

    if (existingShipments.length > 0) {
      return res.status(400).json({
        message: "Shipment already exists for this order",
      });
    }

    const shipmentFields = getShipmentFields(req.body);

    const shipment = await Shipment.create({
      orderId,
      ...shipmentFields,
    });

    return res.status(201).json(shipment);
  } catch (error) {
    return handleError(
      res,
      error,
      "Failed to create shipment"
    );
  }
});

// PUT /api/orders/:orderId/shipment
// Private/Admin
export const updateShipment = asyncHandler(async (req, res) => {
  const orderId = getId(req.params.orderId);

  if (!orderId) {
    return res.status(400).json({
      message: "Invalid order ID",
    });
  }

  try {
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    const shipments = await Shipment.findByOrderId(orderId);
    const shipment = shipments[0] || null;

    if (!shipment) {
      return res.status(404).json({
        message: "Shipment not found",
      });
    }

    const shipmentFields = getShipmentFields(req.body);

    if (Object.keys(shipmentFields).length === 0) {
      return res.status(400).json({
        message: "No valid shipment fields provided",
      });
    }

    const updatedShipment = await Shipment.update(
      shipment.id,
      shipmentFields
    );

    if (!updatedShipment) {
      return res.status(404).json({
        message: "Shipment not found",
      });
    }

    return res.status(200).json(updatedShipment);
  } catch (error) {
    return handleError(
      res,
      error,
      "Failed to update shipment"
    );
  }
});
