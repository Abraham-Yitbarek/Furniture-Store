
import asyncHandler from "express-async-handler";

import User from "../models/User.js";
import Address from "../models/Address.js";
import Order from "../models/Order.js";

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
      success: false,
      message: "Invalid related resource",
    });
  }

  if (error.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "Email is already in use",
    });
  }

  return res.status(500).json({
    success: false,
    message,
  });
};

// ============================================================
// CUSTOMER PROFILE
// ============================================================

// @route   GET /api/customer/profile
// @access  Private

export const getCustomerProfile = asyncHandler(
  async (req, res) => {
    try {
      const user = await User.findById(req.user.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "Customer not found",
        });
      }

      return res.status(200).json({
        success: true,
        customer: user,
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Failed to fetch customer profile"
      );
    }
  }
);

// @route   PUT /api/customer/profile
// @access  Private

export const updateCustomerProfile = asyncHandler(
  async (req, res) => {
    const {
      first_name,
      last_name,
      email,
      phone,
      profile_picture,
    } = req.body;

    if (
      typeof first_name !== "string" ||
      typeof last_name !== "string" ||
      typeof email !== "string" ||
      !first_name.trim() ||
      !last_name.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "First name, last name, and email are required",
      });
    }

    const emailRegex = /^\S+@\S+\.\S+$/;

    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    try {
      const user = await User.findById(req.user.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "Customer not found",
        });
      }

      const updatedUser = await User.update(req.user.id, {
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        email: email.trim().toLowerCase(),
        phone:
          typeof phone === "string"
            ? phone.trim() || null
            : null,
        ...(profile_picture !== undefined && {
          profile_picture,
        }),
      });

      return res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        customer: updatedUser,
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Failed to update customer profile"
      );
    }
  }
);

// ============================================================
// CUSTOMER ADDRESSES
// ============================================================

// @route   GET /api/customer/addresses
// @access  Private

export const getAddresses = asyncHandler(
  async (req, res) => {
    try {
      const addresses = await Address.findByUserId(
        req.user.id
      );

      return res.status(200).json({
        success: true,
        addresses,
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Failed to fetch addresses"
      );
    }
  }
);

// @route   GET /api/customer/addresses/:id
// @access  Private

export const getAddressById = asyncHandler(
  async (req, res) => {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    try {
      const address = await Address.findById(id);

      if (!address) {
        return res.status(404).json({
          success: false,
          message: "Address not found",
        });
      }

      if (
        Number(address.user_id) !== Number(req.user.id)
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Not authorized to access this address",
        });
      }

      return res.status(200).json({
        success: true,
        address,
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Failed to fetch address"
      );
    }
  }
);

// @route   POST /api/customer/addresses
// @access  Private

export const createAddress = asyncHandler(
  async (req, res) => {
    const {
      label = "Home",
      fullName,
      line1,
      line2,
      city,
      region,
      postalCode,
      country,
      phone,
      isDefault = false,
    } = req.body;

    if (
      typeof fullName !== "string" ||
      typeof line1 !== "string" ||
      typeof city !== "string" ||
      typeof country !== "string" ||
      !fullName.trim() ||
      !line1.trim() ||
      !city.trim() ||
      !country.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Full name, address line, city and country are required",
      });
    }

    try {
      const address = await Address.create({
        userId: req.user.id,
        label:
          typeof label === "string"
            ? label.trim() || "Home"
            : "Home",
        fullName: fullName.trim(),
        line1: line1.trim(),
        line2:
          typeof line2 === "string"
            ? line2.trim() || null
            : null,
        city: city.trim(),
        region:
          typeof region === "string"
            ? region.trim() || null
            : null,
        postalCode:
          typeof postalCode === "string"
            ? postalCode.trim() || null
            : null,
        country: country.trim(),
        phone:
          typeof phone === "string"
            ? phone.trim() || null
            : null,
        isDefault: Boolean(isDefault),
      });

      return res.status(201).json({
        success: true,
        address,
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Failed to create address"
      );
    }
  }
);

// @route   PUT /api/customer/addresses/:id
// @access  Private

export const updateAddress = asyncHandler(
  async (req, res) => {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    try {
      const address = await Address.findById(id);

      if (!address) {
        return res.status(404).json({
          success: false,
          message: "Address not found",
        });
      }

      if (
        Number(address.user_id) !== Number(req.user.id)
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Not authorized to update this address",
        });
      }

      const {
        label,
        fullName,
        phone,
        line1,
        line2,
        city,
        region,
        postalCode,
        country,
        isDefault,
      } = req.body;

      const updatedAddress = await Address.update(id, {
        label,
        fullName,
        phone,
        line1,
        line2,
        city,
        region,
        postalCode,
        country,
        isDefault,
      });

      if (!updatedAddress) {
        return res.status(404).json({
          success: false,
          message: "Address could not be updated",
        });
      }

      return res.status(200).json({
        success: true,
        address: updatedAddress,
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Failed to update address"
      );
    }
  }
);

// @route   DELETE /api/customer/addresses/:id
// @access  Private

export const deleteAddress = asyncHandler(
  async (req, res) => {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    try {
      const address = await Address.findById(id);

      if (!address) {
        return res.status(404).json({
          success: false,
          message: "Address not found",
        });
      }

      if (
        Number(address.user_id) !== Number(req.user.id)
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Not authorized to delete this address",
        });
      }

      await Address.delete(id);

      return res.status(200).json({
        success: true,
        message: "Address deleted successfully",
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Failed to delete address"
      );
    }
  }
);

// @route   PUT /api/customer/addresses/:id/default
// @access  Private

export const setDefaultAddress = asyncHandler(
  async (req, res) => {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    try {
      const address = await Address.findById(id);

      if (!address) {
        return res.status(404).json({
          success: false,
          message: "Address not found",
        });
      }

      if (
        Number(address.user_id) !== Number(req.user.id)
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Not authorized to modify this address",
        });
      }

      // userId first, addressId second
      const updatedAddress = await Address.setDefault(
        req.user.id,
        id
      );

      if (!updatedAddress) {
        return res.status(404).json({
          success: false,
          message:
            "Address could not be set as default",
        });
      }

      return res.status(200).json({
        success: true,
        address: updatedAddress,
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Failed to set default address"
      );
    }
  }
);

// ============================================================
// ADMIN CUSTOMER MANAGEMENT
// ============================================================

// @desc    Get all customers
// @route   GET /api/admin/customers
// @access  Admin

export const getAdminCustomers = asyncHandler(
  async (req, res) => {
    try {
      const customers = await User.findAllCustomers();

      return res.status(200).json({
        success: true,
        count: customers.length,
        customers,
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Failed to fetch customers"
      );
    }
  }
);

// @desc    Get customer details
// @route   GET /api/admin/customers/:id
// @access  Admin

export const getAdminCustomerById = asyncHandler(
  async (req, res) => {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    try {
      const customer = await User.findById(id);

      if (!customer || customer.is_admin) {
        return res.status(404).json({
          success: false,
          message: "Customer not found",
        });
      }

      return res.status(200).json({
        success: true,
        customer,
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Failed to fetch customer details"
      );
    }
  }
);

// @desc    Get customer's order history
// @route   GET /api/admin/customers/:id/orders
// @access  Admin

export const getAdminCustomerOrders = asyncHandler(
  async (req, res) => {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    try {
      const customer = await User.findById(id);

      if (!customer || customer.is_admin) {
        return res.status(404).json({
          success: false,
          message: "Customer not found",
        });
      }

      const orders = await Order.findByUser(id);

      return res.status(200).json({
        success: true,
        count: orders.length,
        orders,
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Failed to fetch customer orders"
      );
    }
  }
);

// ============================================================
// EXPORTS
// ============================================================

export default {
  getCustomerProfile,
  updateCustomerProfile,
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  getAdminCustomers,
  getAdminCustomerById,
  getAdminCustomerOrders,
};