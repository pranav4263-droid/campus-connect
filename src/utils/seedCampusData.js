require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const CampusData = require('../models/CampusData');

const defaultCampusData = [
  { key: 'students_under_supervision', label: 'Students', value: 140, type: 'number', category: 'overview', metadata: { subtitle: 'Under supervision', icon: 'users' } },
  { key: 'active_courses', label: 'Courses', value: 5, type: 'number', category: 'overview', metadata: { subtitle: 'Active sections', icon: 'book' } },
  { key: 'announcements_this_week', label: 'Announcements', value: 9, type: 'number', category: 'overview', metadata: { subtitle: 'Posted this week', icon: 'bell' } },
  { key: 'uploads_submitted', label: 'Uploads', value: 28, type: 'number', category: 'overview', metadata: { subtitle: 'Submitted files', icon: 'upload' } },
  { key: 'campus_status', label: 'Platform', value: 'Online', type: 'string', category: 'status', metadata: { subtitle: 'All systems active' } },
  { key: 'campus_mode', label: 'Mode', value: 'Live', type: 'string', category: 'status', metadata: { subtitle: 'Campus sync enabled' } },
];

(async () => {
  await connectDB();

  for (const item of defaultCampusData) {
    const exists = await CampusData.findOne({ key: item.key });
    if (!exists) {
      await CampusData.create(item);
      console.log(`Created campus data: ${item.key}`);
    } else {
      console.log(`Campus data already exists: ${item.key}`);
    }
  }

  console.log('Campus data seeding complete.');
  process.exit(0);
})();
