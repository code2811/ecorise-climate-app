const ScanHistory = require('../models/ScanHistory');
const AlertLog = require('../models/AlertLog');
const User = require('../models/User');

exports.getDashboardStats = async (req, res) => {
  try {
    const { userId } = req.params;

    const wasteScans = await ScanHistory.countDocuments({ userId });
    const recycledItems = await ScanHistory.countDocuments({ userId, recyclable: true });
    const alerts = await AlertLog.countDocuments({ userId });
    
    const user = await User.findById(userId);
    const co2Saved = recycledItems * 2.5;

    res.json({
      wasteScans,
      recycledItems,
      alerts,
      chatSessions: 0,
      co2Saved,
      memberSince: user?.createdAt || new Date()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
