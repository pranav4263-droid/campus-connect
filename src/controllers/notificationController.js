const Notification = require('../models/Notification');
const User = require('../models/User');

const getRoleName = (role) => {
  if (!role) return '';
  if (typeof role === 'string') return role;
  return role.name || '';
};

const buildTargetIds = (payload = {}, users = []) => {
  const normalizeId = (value) => {
    if (!value) return null;
    return value.toString();
  };

  if (Array.isArray(payload.recipients) && payload.recipients.length) {
    return [...new Set(payload.recipients.map(normalizeId).filter(Boolean))];
  }

  if (payload.recipient) {
    return [normalizeId(payload.recipient)];
  }

  const target = payload.target || 'all';
  const targetUsers = users.filter((user) => {
    const roleName = getRoleName(user.role);
    if (target === 'all') return true;
    if (target === 'students' || target === 'student') return roleName === 'student' || roleName === 'user';
    if (target === 'faculty') return roleName === 'faculty';
    if (target === 'admins' || target === 'admin') return roleName === 'admin';
    if (target === 'managers' || target === 'manager') return roleName === 'manager';
    return false;
  });

  return targetUsers.map((user) => normalizeId(user._id)).filter(Boolean);
};

// @route  GET /api/notifications (Admin sees all; regular users see own)
const getNotifications = async (req, res, next) => {
  try {
    const roleName = getRoleName(req.user.role);
    const filter = roleName === 'admin' ? {} : { recipient: req.user._id };

    const notifications = await Notification.find(filter)
      .populate('recipient', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: notifications });
  } catch (err) {
    next(err);
  }
};

// @route  PATCH /api/notifications/:id/read
const markAsRead = async (req, res, next) => {
  try {
    const roleName = getRoleName(req.user.role);
    const query = roleName === 'admin' ? { _id: req.params.id } : { _id: req.params.id, recipient: req.user._id };

    const notification = await Notification.findOne(query);
    if (!notification) return res.status(404).json({ success: false, message: 'Notification not found' });

    notification.read = true;
    await notification.save();

    res.status(200).json({ success: true, data: notification });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/notifications
// Students may ONLY send public announcements (target = 'all').
// Admin can send to all, groups, or specific recipients.
const createNotification = async (req, res, next) => {
  try {
    const { type, message, recipient, recipients, target } = req.body;
    const roleName = getRoleName(req.user.role);
    const isStudent = roleName === 'student' || roleName === 'user';

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Notification message is required' });
    }

    // Student restriction check: Students can ONLY send public broadcasts (target = 'all')
    if (isStudent) {
      if (recipient || (Array.isArray(recipients) && recipients.length) || (target && target !== 'all')) {
        return res.status(403).json({
          success: false,
          message: 'Students can only send public announcements to all users.',
        });
      }
      req.body.target = 'all';
    }

    const allUsers = await User.find().populate('role', 'name');
    const targetIds = buildTargetIds(req.body, allUsers);

    if (!targetIds.length) {
      return res.status(400).json({ success: false, message: 'Please select at least one valid target recipient.' });
    }

    const createdNotifications = [];
    const io = req.app.get('io');
    const userSocketMap = req.app.get('userSocketMap');

    for (const recId of targetIds) {
      const notification = await Notification.create({
        recipient: recId,
        type: type || 'info',
        message: message.trim(),
      });

      createdNotifications.push(notification);

      if (io && userSocketMap) {
        const socketId = userSocketMap.get(recId.toString());
        if (socketId) {
          io.to(socketId).emit('notification', notification);
        }
      }
    }

    res.status(201).json({
      success: true,
      message:
        createdNotifications.length > 1
          ? `Public announcement sent to ${createdNotifications.length} users`
          : 'Notification sent successfully',
      data: createdNotifications.length === 1 ? createdNotifications[0] : createdNotifications,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getNotifications, markAsRead, createNotification, buildTargetIds };
