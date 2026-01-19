const express = require("express");
const router = express.Router();
const { calculateDailyIncome } = require("../services/incomeService");

router.post("/run-income", async (req, res) => {
  await calculateDailyIncome();
  res.json({ message: "Income calculation executed" });
});

module.exports = router;
