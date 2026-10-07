require('dotenv').config();
require('dns').setServers(['8.8.8.8', '1.1.1.1']);

const mongoose = require('mongoose');

const Therapist = require('./src/models/Therapist');
const Availability = require('./src/models/Availability');

const weekly = [1, 2, 3, 4, 5].flatMap((dayOfWeek) => [
  {
    dayOfWeek,
    start: '10:00',
    end: '13:00'
  },
  {
    dayOfWeek,
    start: '15:00',
    end: '18:00'
  }
]);

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB connected');

    // Find Dr. Anita Sharma by email or slug
    let therapist = await Therapist.findOne({
      $or: [
        { email: 'anita@gmail.com' },
        { slug: 'dr-sharma' }
      ]
    });

    // Create therapist if not found
    if (!therapist) {
      therapist = await Therapist.create({
        name: 'Dr. Anita Sharma',
        email: 'anita@gmail.com',
        slug: 'dr-sharma',
        password_hash: 'demo-password',
        bio: 'Professional therapist',
        specializations: [],
        languages: [],
        services: []
      });

      console.log('Dr. Anita Sharma created successfully');
    } else {
      // Update existing therapist
      therapist.name = 'Dr. Anita Sharma';
      therapist.email = 'anita@gmail.com';
      therapist.slug = 'dr-sharma';

      await therapist.save();

      console.log('Dr. Anita Sharma updated successfully');
    }

    // Add/update availability
    await Availability.findOneAndUpdate(
      { therapist: therapist._id },
      {
        therapist: therapist._id,
        timezone: 'Asia/Kolkata',
        sessionDuration: 60,
        bufferMinutes: 10,
        weekly,
        overrides: [],
        blocked: []
      },
      {
        upsert: true,
        new: true
      }
    );

    console.log(
      'Availability added successfully for:',
      therapist.name
    );

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();