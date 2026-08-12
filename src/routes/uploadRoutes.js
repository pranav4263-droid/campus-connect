const express = require('express');
const router = express.Router();
const { uploadFile, getFiles, deleteFile } = require('../controllers/uploadController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/', authMiddleware, upload.single('file'), uploadFile);
router.get('/', authMiddleware, getFiles);
router.delete('/:id', authMiddleware, deleteFile);

module.exports = router;
