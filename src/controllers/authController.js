const User = require('../models/User');
const Role = require('../models/Role');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');
const { sendEmail } = require('../config/mailer');
const jwt = require('jsonwebtoken');

const normalizeRoleValue = (roleValue) => {
  if (!roleValue) return 'student';
  if (typeof roleValue === 'string') return roleValue.toLowerCase().trim();
  if (roleValue.name) return roleValue.name.toLowerCase().trim();
  return String(roleValue).toLowerCase().trim();
};

// @route  POST /api/auth/register
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const rawRole = req.body.role ?? req.body.roleName ?? req.body.roleType ?? 'student';
    const normalizedRole = normalizeRoleValue(rawRole);

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }

    const requestedRole = ['student', 'faculty', 'manager', 'admin'].includes(normalizedRole) ? normalizedRole : 'student';

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const defaultRole = await Role.findOne({ name: requestedRole });
    if (!defaultRole) {
      return res.status(500).json({ success: false, message: `Default role '${requestedRole}' not found. Run: npm run seed` });
    }

    const user = await User.create({ name, email, password, role: defaultRole._id });

    // Fire-and-forget welcome email — don't block registration if SMTP fails
    sendEmail({
      to: user.email,
      subject: 'Welcome!',
      html: `<p>Hi ${user.name}, thanks for registering.</p>`,
    }).catch((err) => console.warn('Welcome email failed:', err.message));

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: { id: user._id, name: user.name, email: user.email, role: defaultRole.name },
        accessToken,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/auth/login
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).select('+password').populate('role');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: { id: user._id, name: user.name, email: user.email, role: user.role.name },
        accessToken,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/auth/refresh
const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({ success: false, message: 'No refresh token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select('+refreshToken');

    if (!user || user.refreshToken !== token) {
      return res.status(403).json({ success: false, message: 'Invalid refresh token' });
    }

    const accessToken = generateAccessToken(user._id);
    res.status(200).json({ success: true, data: { accessToken } });
  } catch (err) {
    return res.status(403).json({ success: false, message: 'Refresh token expired or invalid' });
  }
};

// @route  POST /api/auth/logout
const logoutUser = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      await User.findOneAndUpdate({ refreshToken: token }, { refreshToken: null });
    }
    res.clearCookie('refreshToken');
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/auth/me
const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role.name,
      isVerified: req.user.isVerified,
    },
  });
};

module.exports = { registerUser, loginUser, refreshToken, logoutUser, getMe, normalizeRoleValue };
