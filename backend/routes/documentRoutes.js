const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");

const {
  uploadEmployeeDocument,
  validateAndScanEmployeeDocument
} = require("../middleware/documentUpload");

const {
  getDocuments,
  uploadDocument,
  downloadDocument,
  updateDocument,
  updateVerification,
  deleteDocument
} = require("../controllers/documentController");

router.use(verifyToken);

router.get("/", getDocuments);

router.post(
  "/",
  uploadEmployeeDocument,
  validateAndScanEmployeeDocument,
  uploadDocument
);

router.get("/:id/download", downloadDocument);

router.put(
  "/:id",
  uploadEmployeeDocument,
  validateAndScanEmployeeDocument,
  updateDocument
);

router.patch("/:id/verification", updateVerification);
router.delete("/:id", deleteDocument);

module.exports = router;
