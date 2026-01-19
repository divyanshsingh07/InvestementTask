const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { createInvestment } = require("../controllers/investmentController");

router.post("/", auth, createInvestment);

module.exports = router;
