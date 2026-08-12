const File = require('../models/File');

// @route  POST /api/uploads     (protected)
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file provided' });
    }

    const file = await File.create({
      uploadedBy: req.user._id,
      originalName: req.file.originalname,
      storagePath: `/uploads/${req.file.filename}`, // local path; swap for cloud URL in prod
      mimeType: req.file.mimetype,
      size: req.file.size,
    });

    res.status(201).json({ success: true, data: file });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/uploads      (own files, or all for admin)
const getFiles = async (req, res, next) => {
  try {
    const filter = req.user.role.name === 'admin' ? {} : { uploadedBy: req.user._id };
    const files = await File.find(filter).populate('uploadedBy', 'name email');
    res.status(200).json({ success: true, data: files });
  } catch (err) {
    next(err);
  }
};

// @route  DELETE /api/uploads/:id
const deleteFile = async (req, res, next) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });

    const isOwner = file.uploadedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role.name === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    await file.deleteOne();
    res.status(200).json({ success: true, message: 'File deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { uploadFile, getFiles, deleteFile };
