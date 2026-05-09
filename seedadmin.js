require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const connectDB = require('./config/db');

const seed = async () => {
  await connectDB();
  await User.deleteOne({ email: 'admin@college.edu' });
  await User.create({
    name: 'Admin',
    email: 'admin@college.edu',
    password: 'admin123',
    role: 'admin',
  });
  console.log('Admin created: admin@college.edu / admin123');
  process.exit();
};

seed();
