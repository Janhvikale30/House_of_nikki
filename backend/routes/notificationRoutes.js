const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware");
const {
  getMyNotifications, markNotificationRead, getRecipients, sendNotification
} = require("../controllers/notificationController");

router.use(verifyToken);
router.get("/recipients", getRecipients);
router.get("/", getMyNotifications);
router.patch("/:id/read", markNotificationRead);
router.post("/", sendNotification);

module.exports = router;
