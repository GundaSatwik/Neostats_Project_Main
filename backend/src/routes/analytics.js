const express = require("express");
const Case = require("../models/Case");
const { requireRole } = require("../middleware/auth");

const router = express.Router();

router.get(
  "/overview",
  requireRole(["secretariat", "admin"]),
  async (req, res) => {
    const [byStatus, byCategory, byDepartment, hotspotAgg] = await Promise.all([
      Case.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Case.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Case.aggregate([
        { $group: { _id: "$department", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Case.aggregate([
        {
          $group: {
            _id: { department: "$department", category: "$category" },
            count: { $sum: 1 },
          },
        },
        { $match: { count: { $gte: 5 } } },
      ]),
    ]);

    const hotspots = hotspotAgg.map((h) => ({
      department: h._id.department,
      category: h._id.category,
      count: h.count,
    }));

    res.json({
      byStatus,
      byCategory,
      byDepartment,
      hotspots,
    });
  }
);

module.exports = router;

