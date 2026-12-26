const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware");
const {
  getDepartments,
  getDepartmentOptions,
  createDepartment,
  updateDepartment,
  updateDepartmentStatus
} = require("../controllers/departmentController");

router.use(verifyToken);
router.get("/options", getDepartmentOptions);
router.get("/", getDepartments);
router.post("/", createDepartment);
router.put("/:id", updateDepartment);
router.patch("/:id/status", updateDepartmentStatus);

module.exports = router;
