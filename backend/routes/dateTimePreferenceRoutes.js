
const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware");
const {
  getPreferences,
  updatePreferences
} = require("../controllers/dateTimePreferenceController");

router.use(verifyToken);
router.get("/", getPreferences);
router.put("/", updatePreferences);

module.exports = router;
