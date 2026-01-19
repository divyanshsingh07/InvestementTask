const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { getReferralTree } = require("../controllers/referralController");

router.get("/tree", auth, getReferralTree);

module.exports = router;
