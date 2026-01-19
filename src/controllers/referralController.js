const User = require("../models/User");

const buildTree = async (userId) => {
  const user = await User.findById(userId)
    .select("name email referrals")
    .populate("referrals", "name email");

  if (!user) return null;

  const children = [];
  for (const ref of user.referrals) {
    const childTree = await buildTree(ref._id);
    if (childTree) children.push(childTree);
  }

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    referrals: children
  };
};

exports.getReferralTree = async (req, res) => {
  try {
    const tree = await buildTree(req.user._id);
    res.json(tree);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
