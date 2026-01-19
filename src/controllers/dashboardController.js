const Investment = require("../models/Investment");
const RoiHistory = require("../models/RoiHistory");
const LevelIncome = require("../models/LevelIncome");

exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    const investments = await Investment.find({ userId });
    const totalInvestment = investments.reduce((sum, inv) => sum + inv.amount, 0);

    const roiRecords = await RoiHistory.find({ userId });
    const totalROI = roiRecords.reduce((sum, r) => sum + r.roiAmount, 0);

    const levelIncomes = await LevelIncome.find({ userId });
    const totalLevelIncome = levelIncomes.reduce((sum, l) => sum + l.amount, 0);

    res.json({
      totalInvestment,
      totalROI,
      totalLevelIncome,
      investments
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
