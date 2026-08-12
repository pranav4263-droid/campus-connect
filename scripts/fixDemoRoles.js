require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Role = require('../src/models/Role');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const mapping = {
      'admin@campus.edu': 'admin',
      'manager@campus.edu': 'manager',
      'faculty@campus.edu': 'faculty',
      'student@campus.edu': 'student',
    };

    for (const [email, roleName] of Object.entries(mapping)) {
      const role = await Role.findOne({ name: roleName });
      const user = await User.findOne({ email: email.toLowerCase() });

      if (!role) {
        console.log(`Missing role: ${roleName}`);
        continue;
      }

      if (!user) {
        console.log(`Missing user: ${email}`);
        continue;
      }

      if (String(user.role) !== String(role._id)) {
        user.role = role._id;
        await user.save();
        console.log(`Updated ${email} -> ${roleName}`);
      } else {
        console.log(`OK ${email} -> ${roleName}`);
      }
    }

    await mongoose.disconnect();
    console.log('Role fix complete.');
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();
