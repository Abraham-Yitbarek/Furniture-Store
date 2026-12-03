
import express from "express";

import {
  getDashboard,
} from "../controllers/adminController.js";

import {
  getAdminCustomers,
  getAdminCustomerById,
  getAdminCustomerOrders,
} from "../controllers/customerController.js";

import {
  protect,
  admin,
} from "../middleware/auth.js";

const router = express.Router();

// Dashboard
router.get(
  "/dashboard",
  protect,
  admin,
  getDashboard
);

// Customer management
router.get(
  "/customers",
  protect,
  admin,
  getAdminCustomers
);

router.get(
  "/customers/:id",
  protect,
  admin,
  getAdminCustomerById
);

router.get(
  "/customers/:id/orders",
  protect,
  admin,
  getAdminCustomerOrders
);

export default router;