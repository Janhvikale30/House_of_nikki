const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware");
const {
  getDesignations, getDepartmentOptions, createDesignation,
  updateDesignation, updateDesignationStatus
} = require("../controllers/designationController");

router.use(verifyToken);
router.get("/options", getDepartmentOptions);
router.get("/", getDesignations);
router.post("/", createDesignation);
router.put("/:id", updateDesignation);
router.patch("/:id/status", updateDesignationStatus);

module.exports = router;
