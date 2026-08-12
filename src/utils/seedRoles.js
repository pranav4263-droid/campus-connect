// Run with: npm run seed
// Creates the default admin/manager/user roles if they don't already exist.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Role = require('../models/Role');
const User = require('../models/User');

const defaultRoles = [
  { name: 'admin', permissions: ['create:any', 'read:any', 'update:any', 'delete:any'] },
  { name: 'manager', permissions: ['create:own', 'read:any', 'update:own'] },
  { name: 'student', permissions: ['read:own', 'update:own', 'upload:own'] },
  { name: 'faculty', permissions: ['read:any', 'update:own', 'manage:students', 'notify:campus'] },
];

const demoUsers = [
  { name: 'Admin User', email: 'admin@campus.edu', password: 'admin123', role: 'admin' },
  { name: 'Manager User', email: 'manager@campus.edu', password: 'manager123', role: 'manager' },
  { name: 'Faculty User', email: 'faculty@campus.edu', password: 'faculty123', role: 'faculty' },
  { name: 'Student User', email: 'student@campus.edu', password: 'student123', role: 'student' },
];

(async () => {
  await connectDB();

  for (const role of defaultRoles) {
    const exists = await Role.findOne({ name: role.name });
    if (!exists) {
      await Role.create(role);
      console.log(`Created role: ${role.name}`);
    } else {
      console.log(`Role already exists: ${role.name}`);
    }
  }

  for (const demoUser of demoUsers) {
    const roleDoc = await Role.findOne({ name: demoUser.role });
    if (!roleDoc) {
      console.warn(`Skipping demo user ${demoUser.email}: role '${demoUser.role}' not found.`);
      continue;
    }

    const existingUser = await User.findOne({ email: demoUser.email.toLowerCase() });
    if (!existingUser) {
      await User.create({
        name: demoUser.name,
        email: demoUser.email.toLowerCase(),
        password: demoUser.password,
        role: roleDoc._id,
        isVerified: true,
      });
      console.log(`Created demo user: ${demoUser.email} (${demoUser.role})`);
    } else {
      const currentRoleName = existingUser.role && typeof existingUser.role === 'object' ? existingUser.role.name : (await Role.findById(existingUser.role))?.name;
      if (currentRoleName !== demoUser.role) {
        existingUser.role = roleDoc._id;
        await existingUser.save();
        console.log(`Updated demo user role: ${demoUser.email} -> ${demoUser.role}`);
      } else {
        console.log(`Demo user already exists: ${demoUser.email}`);
      }
    }
  }

  console.log('Seeding complete.');
  process.exit(0);
})();
