const cron = require("node-cron");
const { calculateDailyIncome } = require("../services/incomeService");

const startDailyIncomeCron = () => {
  cron.schedule("0 0 * * *", async () => {
    console.log("Running daily income cron job...");
    try {
      await calculateDailyIncome();
      console.log("Daily income calculation completed");
    } catch (error) {
      console.error("Cron job error:", error.message);
    }
  });
};

module.exports = startDailyIncomeCron;
