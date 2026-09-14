const reportService = require("../services/report.service");

const getReports = async (req, res) => {
  try {
    const groupedReports = await reportService.getReportsGroupedByRepo(
      req.user._id
    );

    res.status(200).json({
      repositories: groupedReports,
    });
  } catch (error) {
    console.log("Get Reports Error:", error);

    res.status(500).json({
      message: "Failed to fetch reports",
    });
  }
};

const getReportById = async (req, res) => {
  try {
    const report = await reportService.getReportById(
      req.user._id,
      req.params.id
    );

    if (!report) {
      return res.status(404).json({
        message: "Report not found",
      });
    }

    res.status(200).json({
      report,
    });
  } catch (error) {
    console.log("Get Report By Id Error:", error);

    res.status(500).json({
      message: "Failed to fetch report",
    });
  }
};

module.exports = {
  getReports,
  getReportById,
};