const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");

const {
  getBranches,
  createBranch,
  updateBranch,
  updateBranchStatus,
  deleteBranch
} = require("../controllers/branchController");

router.use(verifyToken);

router.get("/", getBranches);
router.post("/", createBranch);
router.put("/:id", updateBranch);
router.patch("/:id/status", updateBranchStatus);
router.delete("/:id", deleteBranch);

module.exports = router;
