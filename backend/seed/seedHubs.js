const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const hubsData = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Express Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Vadodara Maintenance Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false,
  },
];

const seedHubs = async () => {
  try {
    await connectDB();

    for (const hub of hubsData) {
      await Hub.findOneAndUpdate(
        { name: hub.name, pincode: hub.pincode },
        { $set: hub },
        { upsert: true, returnDocument: 'after', runValidators: true }
      );
    }

    const allHubs = await Hub.find().sort({ name: 1 });
    console.log(`Seed complete. Total hubs in database: ${allHubs.length}`);
    allHubs.forEach((h) => {
      console.log(`- ${h.name} (${h.city}, ${h.pincode}) | Operational: ${h.isOperational}`);
    });
  } catch (error) {
    console.error('Error seeding hubs:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedHubs();
