import express from "express";
import {
  getAdminStats,
  getAdminCreators,
  getAdminCreatorDetail,
  getAdminDonations,
} from "../controllers/adminController.js";
import { adminAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

// Enforce adminAuth on all routes
router.use(adminAuth);

// Platform Overview Statistics
router.get("/stats", getAdminStats);

// All Creators & Earnings
router.get("/creators", getAdminCreators);

// Single Creator Detail
router.get("/creators/:id", getAdminCreatorDetail);

// Global Transaction Ledger
router.get("/donations", getAdminDonations);

export default router;
