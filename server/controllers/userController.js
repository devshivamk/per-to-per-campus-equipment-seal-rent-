const User = require('../models/User');

// @desc    Get own profile
// @route   GET /api/users/profile
exports.getProfile = async (req, res) => {
  res.json({ success: true, user: req.user });
};

// @desc    Update own profile
// @route   PATCH /api/users/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, college, branch, profileImage } = req.body;
    const updates = {};
    if (name) updates.name = name.trim();
    if (phone !== undefined) updates.phone = phone;
    if (college) updates.college = college;
    if (branch) updates.branch = branch;
    if (profileImage) updates.profileImage = profileImage;

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-passwordHash');

    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

// @desc    Get public user by ID
// @route   GET /api/users/:id
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('name college branch profileImage averageRating createdAt');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};
