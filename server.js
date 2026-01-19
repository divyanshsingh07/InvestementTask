const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./src/config/db");
const Investment = require("./src/models/Investment");
require("./src/models/RoiHistory");
require("./src/models/LevelIncome");

dotenv.config();

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
const authRoutes = require("./src/routes/authRoutes");
app.use("/api/auth", authRoutes);
const testRoutes = require("./src/routes/testRoutes");
app.use("/api/test", testRoutes);
const investmentRoutes = require("./src/routes/investmentRoutes");
app.use("/api/investments", investmentRoutes);
const dashboardRoutes = require("./src/routes/dashboardRoutes");
app.use("/api/dashboard", dashboardRoutes);
const referralRoutes = require("./src/routes/referralRoutes");
app.use("/api/referrals", referralRoutes);
const adminRoutes = require("./src/routes/adminRoutes");
app.use("/api/admin", adminRoutes);
const startDailyIncomeCron = require("./src/cron/dailyIncomeCron");

const startServer = async () => {
  await connectDB();
  startDailyIncomeCron();
  const PORT = process.env.PORT || 8000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

app.get("/", (req, res) => {
  res.send("API running on port 8000");
});

startServer();
