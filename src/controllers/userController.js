const User = require('../models/User');
const Role = require('../models/Role');

const resolveRoleId = async (roleValue) => {
  if (!roleValue) return null;

  if (typeof roleValue === 'string') {
    const roleDoc = await Role.findOne({ name: roleValue.toLowerCase().trim() });
    return roleDoc?._id || null;
  }

  if (roleValue.name) {
    const roleDoc = await Role.findOne({ name: roleValue.name.toLowerCase().trim() });
    return roleDoc?._id || null;
  }

  return roleValue;
};

// @route  GET /api/users        (admin, manager)
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().populate('role', 'name permissions');
    res.status(200).json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/users/:id    (self, admin)
const getUserById = async (req, res, next) => {
  try {
    const isSelf = req.user._id.toString() === req.params.id;
    const isAdmin = req.user.role.name === 'admin';
    if (!isSelf && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const user = await User.findById(req.params.id).populate('role', 'name permissions');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/users       (admin)
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, roleName } = req.body;
    const resolvedRoleId = await resolveRoleId(role ?? roleName ?? 'student');

    if (!resolvedRoleId) {
      return res.status(400).json({ success: false, message: 'A valid role is required.' });
    }

    const user = await User.create({ name, email, password, role: resolvedRoleId });
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/users/:id    (self, admin)
const updateUser = async (req, res, next) => {
  try {
    const isSelf = req.user._id.toString() === req.params.id;
    const isAdmin = req.user.role.name === 'admin';
    if (!isSelf && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const updates = { ...req.body };
    // Only admins may change roles
    if (!isAdmin) delete updates.role;
    delete updates.password; // use a dedicated change-password flow instead

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('role', 'name permissions');

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// @route  DELETE /api/users/:id (admin)
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getUsers, getUserById, createUser, updateUser, deleteUser };
