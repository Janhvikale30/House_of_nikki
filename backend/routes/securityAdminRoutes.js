const express = require("express");
const router = express.Router();
const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");
const controller = require("../controllers/securityAdminController");

router.use(verifyToken, verifyAdmin);
router.get("/users", controller.getUsers);
router.put("/users/:id", controller.updateUser);
router.get("/roles", controller.getRoles);
router.post("/roles", controller.createRole);
router.put("/roles/:id/permissions", controller.updateRolePermissions);
router.get("/audit-logs", controller.getAuditLogs);

module.exports = router;
