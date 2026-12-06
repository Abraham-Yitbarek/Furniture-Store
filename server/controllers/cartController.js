
import Cart from "../models/Cart.js";

// ============================================================
// Shared validation helpers
// ============================================================
const isValidId = (value) =>
  Number.isInteger(Number(value)) && Number(value) > 0;

const isValidQuantity = (value) =>
  value !== undefined &&
  value !== null &&
  value !== "" &&
  Number.isInteger(Number(value)) &&
  Number(value) >= 1;

const sendCartError = (res, error, fallbackMessage) => {
  const errors = {
    VARIANT_NOT_FOUND: {
      status: 404,
      message: "Product variant not found",
    },
    VARIANT_INACTIVE: {
      status: 400,
      message: "This product variant is currently unavailable",
    },
    INSUFFICIENT_STOCK: {
      status: 400,
      message: error.message,
    },
    CART_ITEM_NOT_FOUND: {
      status: 404,
      message: "Cart item not found",
    },
  };

  const knownError = errors[error.code];

  if (knownError) {
    return res.status(knownError.status).json({
      success: false,
      message: knownError.message,
    });
  }

  console.error(fallbackMessage, error);

  return res.status(500).json({
    success: false,
    message: fallbackMessage,
  });
};

// ============================================================
// Get active cart
// ============================================================
export const getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    let cart = await Cart.findActiveByUserId(userId);

    if (!cart) {
      cart = await Cart.create(userId);
    }

    const cartWithItems = await Cart.findWithItems(cart.id);

    return res.status(200).json({
      success: true,
      cart: cartWithItems,
    });
  } catch (error) {
    return sendCartError(
      res,
      error,
      "Failed to fetch cart"
    );
  }
};

// ============================================================
// Get all carts belonging to user
// ============================================================
export const getUserCarts = async (req, res) => {
  try {
    const carts = await Cart.findByUserId(req.user.id);

    return res.status(200).json({
      success: true,
      count: carts.length,
      carts,
    });
  } catch (error) {
    return sendCartError(
      res,
      error,
      "Failed to fetch carts"
    );
  }
};

// ============================================================
// Get cart by ID
// ============================================================
export const getCartById = async (req, res) => {
  try {
    const cartId = Number(req.params.id);

    if (!isValidId(cartId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart ID",
      });
    }

    const cart = await Cart.findById(cartId);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    if (Number(cart.user_id) !== Number(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this cart",
      });
    }

    const cartWithItems = await Cart.findWithItems(cartId);

    return res.status(200).json({
      success: true,
      cart: cartWithItems,
    });
  } catch (error) {
    return sendCartError(
      res,
      error,
      "Failed to fetch cart"
    );
  }
};

// ============================================================
// Create cart
// ============================================================
export const createCart = async (req, res) => {
  try {
    const cart = await Cart.create(req.user.id);

    return res.status(201).json({
      success: true,
      message: "Cart created successfully",
      cart,
    });
  } catch (error) {
    return sendCartError(
      res,
      error,
      "Failed to create cart"
    );
  }
};

// ============================================================
// Add product variant to cart
// ============================================================
export const addToCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      product_variant_id,
      quantity = 1,
    } = req.body;

    if (!isValidId(product_variant_id)) {
      return res.status(400).json({
        success: false,
        message: "A valid product variant ID is required",
      });
    }

    if (!isValidQuantity(quantity)) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number",
      });
    }

    let cart = await Cart.findActiveByUserId(userId);

    if (!cart) {
      cart = await Cart.create(userId);
    }

    const item = await Cart.addItem({
      cartId: cart.id,
      productVariantId: Number(product_variant_id),
      quantity: Number(quantity),
    });

    const updatedCart = await Cart.findWithItems(cart.id);

    return res.status(201).json({
      success: true,
      message: "Product added to cart",
      item,
      cart: updatedCart,
    });
  } catch (error) {
    return sendCartError(
      res,
      error,
      "Failed to add product to cart"
    );
  }
};

// ============================================================
// Get individual cart item
// ============================================================
export const getCartItem = async (req, res) => {
  try {
    const itemId = Number(req.params.itemId);

    if (!isValidId(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item ID",
      });
    }

    const item = await Cart.findItem(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const cart = await Cart.findById(item.cart_id);

    if (!cart || Number(cart.user_id) !== Number(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    return res.status(200).json({
      success: true,
      item,
    });
  } catch (error) {
    return sendCartError(
      res,
      error,
      "Failed to fetch cart item"
    );
  }
};

// ============================================================
// Update cart item quantity
// ============================================================
export const updateCartItem = async (req, res) => {
  try {
    const itemId = Number(req.params.itemId);
    const { quantity } = req.body;

    if (!isValidId(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item ID",
      });
    }

    if (!isValidQuantity(quantity)) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number",
      });
    }

    const existingItem = await Cart.findItem(itemId);

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const cart = await Cart.findById(existingItem.cart_id);

    if (!cart || Number(cart.user_id) !== Number(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    const item = await Cart.updateItemQuantity(
      itemId,
      Number(quantity)
    );

    const updatedCart = await Cart.findWithItems(cart.id);

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated",
      item,
      cart: updatedCart,
    });
  } catch (error) {
    return sendCartError(
      res,
      error,
      "Failed to update cart item"
    );
  }
};

// ============================================================
// Remove item from cart
// ============================================================
export const removeFromCart = async (req, res) => {
  try {
    const itemId = Number(req.params.itemId);

    if (!isValidId(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item ID",
      });
    }

    const existingItem = await Cart.findItem(itemId);

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const cart = await Cart.findById(existingItem.cart_id);

    if (!cart || Number(cart.user_id) !== Number(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    await Cart.removeItem(itemId);

    const updatedCart = await Cart.findWithItems(cart.id);

    return res.status(200).json({
      success: true,
      message: "Item removed from cart",
      cart: updatedCart,
    });
  } catch (error) {
    return sendCartError(
      res,
      error,
      "Failed to remove cart item"
    );
  }
};

// ============================================================
// Clear active cart
// ============================================================
export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findActiveByUserId(req.user.id);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Active cart not found",
      });
    }

    await Cart.clear(cart.id);

    const updatedCart = await Cart.findWithItems(cart.id);

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
      cart: updatedCart,
    });
  } catch (error) {
    return sendCartError(
      res,
      error,
      "Failed to clear cart"
    );
  }
};

// ============================================================
// Update cart status
// ============================================================
export const updateCartStatus = async (req, res) => {
  try {
    const cartId = Number(req.params.id);
    const { status } = req.body;

    if (!isValidId(cartId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart ID",
      });
    }

    const allowedStatuses = [
      "active",
      "converted",
      "abandoned",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart status",
      });
    }

    const cart = await Cart.findById(cartId);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    if (Number(cart.user_id) !== Number(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    const updatedCart = await Cart.updateStatus(
      cartId,
      status
    );

    return res.status(200).json({
      success: true,
      message: "Cart status updated",
      cart: updatedCart,
    });
  } catch (error) {
    return sendCartError(
      res,
      error,
      "Failed to update cart status"
    );
  }
};

// ============================================================
// Delete cart
// ============================================================
export const deleteCart = async (req, res) => {
  try {
    const cartId = Number(req.params.id);

    if (!isValidId(cartId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart ID",
      });
    }

    const cart = await Cart.findById(cartId);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    if (Number(cart.user_id) !== Number(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    const deletedCart = await Cart.delete(cartId);

    return res.status(200).json({
      success: true,
      message: "Cart deleted successfully",
      cart: deletedCart,
    });
  } catch (error) {
    return sendCartError(
      res,
      error,
      "Failed to delete cart"
    );
  }
};