require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Role = require('./src/models/Role');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const emails = ['admin@campus.edu', 'manager@campus.edu', 'faculty@campus.edu', 'student@campus.edu'];
    const users = await User.find({ email: { $in: emails } }).populate('role', 'name');

    for (const user of users) {
      const roleName = user.role && user.role.name ? user.role.name : 'UNKNOWN';
      console.log(`${user.email} -> ${roleName}`);
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();
