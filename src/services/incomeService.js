const Investment = require("../models/Investment");
const RoiHistory = require("../models/RoiHistory");
const LevelIncome = require("../models/LevelIncome");
const User = require("../models/User");

const DAILY_ROI_RATE = 0.01;
const LEVEL_RATES = [0.05, 0.03, 0.01];

exports.calculateDailyIncome = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const investments = await Investment.find({ status: "active" });

  for (const investment of investments) {
    const alreadyCalculated = await RoiHistory.findOne({
      investmentId: investment._id,
      date: today
    });

    if (alreadyCalculated) continue;

    const roiAmount = investment.amount * DAILY_ROI_RATE;

    await RoiHistory.create({
      userId: investment.userId,
      investmentId: investment._id,
      date: today,
      roiAmount
    });

    await User.findByIdAndUpdate(investment.userId, {
      $inc: { balance: roiAmount }
    });

    let currentUser = await User.findById(investment.userId);

    for (let level = 0; level < LEVEL_RATES.length; level++) {
      if (!currentUser?.referredBy) break;

      const parent = await User.findById(currentUser.referredBy);
      if (!parent) break;

      const commission = roiAmount * LEVEL_RATES[level];

      await LevelIncome.create({
        userId: parent._id,
        fromUser: investment.userId,
        level: level + 1,
        amount: commission,
        date: today
      });

      await User.findByIdAndUpdate(parent._id, {
        $inc: { balance: commission }
      });

      currentUser = parent;
    }
  }
};
