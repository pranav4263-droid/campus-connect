const CampusData = require('../models/CampusData');

const getOverviewData = async (req, res, next) => {
  try {
    const data = await CampusData.find({ category: 'overview' }).sort({ createdAt: 1 });
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getCampusStatus = async (req, res, next) => {
  try {
    const data = await CampusData.find({ category: 'status' }).sort({ createdAt: 1 });
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const createCampusDataItem = async (req, res, next) => {
  try {
    const item = await CampusData.create(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getOverviewData,
  getCampusStatus,
  createCampusDataItem,
};
