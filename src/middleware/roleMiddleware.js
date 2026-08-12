// Usage: router.delete('/users/:id', authMiddleware, checkRole('admin'), controller)
const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ success: false, message: 'Forbidden: no role assigned' });
    }
    if (!allowedRoles.includes(req.user.role.name)) {
      return res.status(403).json({ success: false, message: 'Forbidden: insufficient role' });
    }
    next();
  };
};

// Usage: router.post('/posts', authMiddleware, checkPermission('create:post'), controller)
const checkPermission = (...requiredPermissions) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ success: false, message: 'Forbidden: no role assigned' });
    }
    const userPermissions = req.user.role.permissions || [];
    const hasPermission = requiredPermissions.every((p) => userPermissions.includes(p));
    if (!hasPermission) {
      return res.status(403).json({ success: false, message: 'Forbidden: missing permission' });
    }
    next();
  };
};

module.exports = { checkRole, checkPermission };
