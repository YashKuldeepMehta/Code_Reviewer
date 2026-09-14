const router = require("express").Router();
const authMiddleware = require("../middleware/auth.middleware");

const {
  getReports,
  getReportById,
} = require("../controllers/report.controller");

router.get("/", authMiddleware, getReports);
router.get("/:id", authMiddleware, getReportById);

module.exports = router;