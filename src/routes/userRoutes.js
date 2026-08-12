const express = require('express');
const router = express.Router();
const { getUsers, getUserById, createUser, updateUser, deleteUser } = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

router.get('/', authMiddleware, checkRole('admin', 'manager'), getUsers);
router.get('/:id', authMiddleware, getUserById); // self-or-admin check happens inside controller
router.post('/', authMiddleware, checkRole('admin'), createUser);
router.put('/:id', authMiddleware, updateUser); // self-or-admin check happens inside controller
router.delete('/:id', authMiddleware, checkRole('admin'), deleteUser);

module.exports = router;
