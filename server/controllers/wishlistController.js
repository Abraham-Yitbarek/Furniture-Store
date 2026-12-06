
import asyncHandler from "express-async-handler";
import Wishlist from "../models/Wishlist.js";

// ==========================================
// HELPERS
// ==========================================

const getId = (value) => {
  const id = Number(value);

  return Number.isInteger(id) && id > 0 ? id : null;
};

const ownsWishlist = (wishlist, userId) =>
  Number(wishlist?.user_id) === Number(userId);

const handleError = (
  res,
  error,
  message = "Something went wrong"
) => {
  console.error("Wishlist error:", error);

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

  return res.status(500).json({ message });
};

// ==========================================
// GET USER WISHLISTS
// ==========================================

export const getWishlists = asyncHandler(async (req, res) => {
  try {
    const wishlists = await Wishlist.findByUserId(req.user.id);

    return res.status(200).json(wishlists);
  } catch (error) {
    return handleError(res, error, "Failed to fetch wishlists");
  }
});

// ==========================================
// GET DEFAULT WISHLIST
// Create one automatically if it doesn't exist.
// ==========================================

export const getDefaultWishlist = asyncHandler(async (req, res) => {
  try {
    let wishlist = await Wishlist.findDefaultByUserId(req.user.id);

    if (!wishlist) {
      wishlist = await Wishlist.create({
        userId: req.user.id,
        name: "My Wishlist",
        isDefault: true,
      });
    }

    return res.status(200).json(wishlist);
  } catch (error) {
    return handleError(
      res,
      error,
      "Failed to fetch or create default wishlist"
    );
  }
});

// ==========================================
// GET WISHLIST BY ID
// ==========================================

export const getWishlistById = asyncHandler(async (req, res) => {
  const id = getId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "Invalid wishlist ID",
    });
  }

  try {
    const wishlist = await Wishlist.findWithItems(id);

    if (!wishlist) {
      return res.status(404).json({
        message: "Wishlist not found",
      });
    }

    if (!ownsWishlist(wishlist, req.user.id)) {
      return res.status(403).json({
        message: "Not authorized to access this wishlist",
      });
    }

    return res.status(200).json(wishlist);
  } catch (error) {
    return handleError(res, error, "Failed to fetch wishlist");
  }
});

// ==========================================
// CREATE WISHLIST
// ==========================================

export const createWishlist = asyncHandler(async (req, res) => {
  const { name, isDefault = false } = req.body;

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      message: "Wishlist name is required",
    });
  }

  if (typeof isDefault !== "boolean") {
    return res.status(400).json({
      message: "isDefault must be a boolean",
    });
  }

  try {
    // If this is the default wishlist, check whether one already exists.
    if (isDefault) {
      const existingDefault = await Wishlist.findDefaultByUserId(
        req.user.id
      );

      if (existingDefault) {
        return res.status(200).json(existingDefault);
      }
    }

    const wishlist = await Wishlist.create({
      userId: req.user.id,
      name: name.trim(),
      isDefault,
    });

    return res.status(201).json(wishlist);
  } catch (error) {
    return handleError(res, error, "Failed to create wishlist");
  }
});

// ==========================================
// UPDATE WISHLIST
// ==========================================

export const updateWishlist = asyncHandler(async (req, res) => {
  const id = getId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "Invalid wishlist ID",
    });
  }

  try {
    const wishlist = await Wishlist.findById(id);

    if (!wishlist) {
      return res.status(404).json({
        message: "Wishlist not found",
      });
    }

    if (!ownsWishlist(wishlist, req.user.id)) {
      return res.status(403).json({
        message: "Not authorized to update this wishlist",
      });
    }

    if (
      req.body.name !== undefined &&
      (typeof req.body.name !== "string" ||
        !req.body.name.trim())
    ) {
      return res.status(400).json({
        message: "Wishlist name cannot be empty",
      });
    }

    if (
      req.body.isDefault !== undefined &&
      typeof req.body.isDefault !== "boolean"
    ) {
      return res.status(400).json({
        message: "isDefault must be a boolean",
      });
    }

    const updatedWishlist = await Wishlist.update(id, {
      name:
        typeof req.body.name === "string"
          ? req.body.name.trim()
          : undefined,
      isDefault:
        typeof req.body.isDefault === "boolean"
          ? req.body.isDefault
          : undefined,
    });

    return res.status(200).json(updatedWishlist);
  } catch (error) {
    return handleError(res, error, "Failed to update wishlist");
  }
});

// ==========================================
// DELETE WISHLIST
// ==========================================

export const deleteWishlist = asyncHandler(async (req, res) => {
  const id = getId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "Invalid wishlist ID",
    });
  }

  try {
    const wishlist = await Wishlist.findById(id);

    if (!wishlist) {
      return res.status(404).json({
        message: "Wishlist not found",
      });
    }

    if (!ownsWishlist(wishlist, req.user.id)) {
      return res.status(403).json({
        message: "Not authorized to delete this wishlist",
      });
    }

    if (
      wishlist.is_default === true ||
      wishlist.is_default === "true"
    ) {
      return res.status(400).json({
        message: "Default wishlist cannot be deleted",
      });
    }

    await Wishlist.delete(id);

    return res.status(200).json({
      message: "Wishlist deleted successfully",
    });
  } catch (error) {
    return handleError(res, error, "Failed to delete wishlist");
  }
});

// ==========================================
// ADD ITEM TO WISHLIST
// ==========================================

export const addToWishlist = asyncHandler(async (req, res) => {
  const { wishlistId, productVariantId } = req.body;

  const parsedWishlistId = getId(wishlistId);
  const parsedProductVariantId = getId(productVariantId);

  if (!parsedWishlistId) {
    return res.status(400).json({
      message: "Valid wishlist ID is required",
    });
  }

  if (!parsedProductVariantId) {
    return res.status(400).json({
      message: "Valid product variant ID is required",
    });
  }

  try {
    const wishlist = await Wishlist.findById(parsedWishlistId);

    if (!wishlist) {
      return res.status(404).json({
        message: "Wishlist not found",
      });
    }

    if (!ownsWishlist(wishlist, req.user.id)) {
      return res.status(403).json({
        message: "Not authorized to modify this wishlist",
      });
    }

    const item = await Wishlist.addItem(
      parsedWishlistId,
      parsedProductVariantId
    );

    // A duplicate item already exists.
    // The frontend can reload the wishlist to synchronize its state.
    if (!item) {
      return res.status(200).json({
        message: "This product is already in your wishlist",
        alreadyExists: true,
      });
    }

    return res.status(201).json({
      message: "Item added to wishlist successfully",
      item,
    });
  } catch (error) {
    return handleError(res, error, "Failed to add item to wishlist");
  }
});

// ==========================================
// GET WISHLIST ITEM
// ==========================================

export const getWishlistItem = asyncHandler(async (req, res) => {
  const itemId = getId(req.params.itemId);

  if (!itemId) {
    return res.status(400).json({
      message: "Invalid wishlist item ID",
    });
  }

  try {
    const item = await Wishlist.findItem(itemId);

    if (!item) {
      return res.status(404).json({
        message: "Wishlist item not found",
      });
    }

    const wishlist = await Wishlist.findById(item.wishlist_id);

    if (!wishlist || !ownsWishlist(wishlist, req.user.id)) {
      return res.status(403).json({
        message: "Not authorized to access this wishlist item",
      });
    }

    return res.status(200).json(item);
  } catch (error) {
    return handleError(res, error, "Failed to fetch wishlist item");
  }
});

// ==========================================
// REMOVE ITEM FROM WISHLIST
// ==========================================

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const itemId = getId(req.params.itemId);

  if (!itemId) {
    return res.status(400).json({
      message: "Invalid wishlist item ID",
    });
  }

  try {
    const item = await Wishlist.findItem(itemId);

    if (!item) {
      return res.status(404).json({
        message: "Wishlist item not found",
      });
    }

    const wishlist = await Wishlist.findById(item.wishlist_id);

    if (!wishlist || !ownsWishlist(wishlist, req.user.id)) {
      return res.status(403).json({
        message: "Not authorized to modify this wishlist item",
      });
    }

    await Wishlist.removeItem(itemId);

    return res.status(200).json({
      message: "Item removed from wishlist",
    });
  } catch (error) {
    return handleError(res, error, "Failed to remove wishlist item");
  }
});

// ==========================================
// CLEAR WISHLIST
// ==========================================

export const clearWishlist = asyncHandler(async (req, res) => {
  const id = getId(req.params.id);

  if (!id) {
    return res.status(400).json({
      message: "Invalid wishlist ID",
    });
  }

  try {
    const wishlist = await Wishlist.findById(id);

    if (!wishlist) {
      return res.status(404).json({
        message: "Wishlist not found",
      });
    }

    if (!ownsWishlist(wishlist, req.user.id)) {
      return res.status(403).json({
        message: "Not authorized to modify this wishlist",
      });
    }

    await Wishlist.clear(id);

    return res.status(200).json({
      message: "Wishlist cleared successfully",
    });
  } catch (error) {
    return handleError(res, error, "Failed to clear wishlist");
  }
});