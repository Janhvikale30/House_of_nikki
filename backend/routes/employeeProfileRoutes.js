const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware");
const {
  getMyEmployeeProfile,
  getEmployeeProfile,
  updateEmployeeProfile,
  changeEmployeeStatus
} = require("../controllers/employeeProfileController");

router.use(verifyToken);
router.get("/me", getMyEmployeeProfile);
router.get("/:id", getEmployeeProfile);
router.put("/:id", updateEmployeeProfile);
router.patch("/:id/status", changeEmployeeStatus);

module.exports = router;
