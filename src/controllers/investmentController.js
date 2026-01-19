const Investment = require("../models/Investment");

exports.createInvestment = async (req, res) => {
  try {
    const { amount, plan, durationDays } = req.body;

    if (!amount || !plan || !durationDays) {
      return res.status(400).json({ message: "All fields required" });
    }

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + durationDays);

    const investment = await Investment.create({
      userId: req.user._id,
      amount,
      plan,
      startDate,
      endDate,
      status: "active"
    });

    res.status(201).json({
      message: "Investment created successfully",
      investment
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
