
const express = require("express");
const router = express.Router();

const {
  verifyToken,
  verifyAdmin
} = require("../middleware/authMiddleware");

const {
  getPendingEmployees,
  approveEmployee,
  rejectEmployee
} = require("../controllers/adminController");

// All routes require Admin authentication
router.use(verifyToken, verifyAdmin);

// Get pending employee requests
router.get("/pending-employees", getPendingEmployees);

// Approve employee
router.put("/approve-employee/:id", approveEmployee);

// Reject employee
router.put("/reject-employee/:id", rejectEmployee);

module.exports = router;
