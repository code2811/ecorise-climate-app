const User = require('../models/User');

exports.login = async (req, res) => {
  try {
    const { email, name, language } = req.body;

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        email,
        name,
        language
      });
    } else {
      user.name = name;
      user.language = language;
      await user.save();
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
