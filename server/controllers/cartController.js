import Cart from "../models/Cart.js";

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
    console.error("Get cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch cart",
    });
  }
};

export const getUserCarts = async (req, res) => {
  try {
    const userId = req.user.id;

    const carts = await Cart.findByUserId(userId);

    return res.status(200).json({
      success: true,
      count: carts.length,
      carts,
    });
  } catch (error) {
    console.error("Get user carts error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch carts",
    });
  }
};

export const getCartById = async (req, res) => {
  try {
    const cartId = Number(req.params.id);

    if (!Number.isInteger(cartId) || cartId <= 0) {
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
    console.error("Get cart by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch cart",
    });
  }
};

export const createCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const cart = await Cart.create(userId);

    return res.status(201).json({
      success: true,
      message: "Cart created successfully",
      cart,
    });
  } catch (error) {
    console.error("Create cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create cart",
    });
  }
};

export const addToCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      product_variant_id,
      quantity = 1,
      unit_price,
    } = req.body;

    if (!product_variant_id) {
      return res.status(400).json({
        success: false,
        message: "Product variant ID is required",
      });
    }

    if (Number(quantity) < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be at least 1",
      });
    }

    if (unit_price === undefined || Number(unit_price) < 0) {
      return res.status(400).json({
        success: false,
        message: "Valid unit price is required",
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
      unitPrice: Number(unit_price),
    });

    const updatedCart = await Cart.findWithItems(cart.id);

    return res.status(201).json({
      success: true,
      message: "Product added to cart",
      item,
      cart: updatedCart,
    });
  } catch (error) {
    console.error("Add to cart error:", error);

    if (error.code === "23503") {
      return res.status(400).json({
        success: false,
        message: "Product variant does not exist",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to add product to cart",
    });
  }
};

export const getCartItem = async (req, res) => {
  try {
    const itemId = Number(req.params.itemId);

    if (!Number.isInteger(itemId) || itemId <= 0) {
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

    if (
      !cart ||
      Number(cart.user_id) !== Number(req.user.id)
    ) {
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
    console.error("Get cart item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch cart item",
    });
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const itemId = Number(req.params.itemId);
    const { quantity } = req.body;

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item ID",
      });
    }

    if (
      quantity === undefined ||
      Number(quantity) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be at least 1",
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

    if (
      !cart ||
      Number(cart.user_id) !== Number(req.user.id)
    ) {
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
    console.error("Update cart item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update cart item",
    });
  }
};

export const removeFromCart = async (req, res) => {
  try {
    const itemId = Number(req.params.itemId);

    if (!Number.isInteger(itemId) || itemId <= 0) {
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

    if (
      !cart ||
      Number(cart.user_id) !== Number(req.user.id)
    ) {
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
    console.error("Remove cart item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove cart item",
    });
  }
};

export const clearCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const cart = await Cart.findActiveByUserId(userId);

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
    console.error("Clear cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to clear cart",
    });
  }
};

export const updateCartStatus = async (req, res) => {
  try {
    const cartId = Number(req.params.id);
    const { status } = req.body;

    const allowedStatuses = [
      "active",
      "converted",
      "abandoned",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid status. Allowed: active, converted, abandoned",
      });
    }

    const cart = await Cart.findById(cartId);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    if (
      Number(cart.user_id) !== Number(req.user.id)
    ) {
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
    console.error("Update cart status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update cart status",
    });
  }
};

export const deleteCart = async (req, res) => {
  try {
    const cartId = Number(req.params.id);

    if (!Number.isInteger(cartId) || cartId <= 0) {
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

    if (
      Number(cart.user_id) !== Number(req.user.id)
    ) {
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
    console.error("Delete cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete cart",
    });
  }
};