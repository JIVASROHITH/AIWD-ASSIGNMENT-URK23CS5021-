import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

// Import our Mongoose Models
import Event from './models/Event.js';
import User from './models/User.js';
import Registration from './models/Registration.js';

// Load environment variables for DB connection
dotenv.config();

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Seed Script Hooked! Purging old data...');

        // 1. Wipe all existing collections to ensure a clean slate
        await Event.deleteMany({});
        await User.deleteMany({});
        await Registration.deleteMany({});

        console.log('Collections cleared. Generating User profiles...');

        // 2. Generate Base Users & Hash their passwords for security testing
        const salt = await bcrypt.genSalt(10);
        const adminPassword = await bcrypt.hash('AdminSecret123!', salt);
        const userPassword = await bcrypt.hash('Password123!', salt);

        const usersToSeed = [
            {
                name: "Admin User",
                email: "admin@logansdome.com",
                password: adminPassword,
                phone: "5551234567",
                isAdmin: true
            },
            {
                name: "John Doe",
                email: "john@example.com",
                password: userPassword,
                phone: "5559876543",
                isAdmin: false
            }
        ];

        // Mongoose insertMany skips pre-save hooks, which is why we pre-hashed the passwords above
        const createdUsers = await User.insertMany(usersToSeed);
        const adminUserId = createdUsers[0]._id; // Capture Admin's ObjectId to assign as Event Creator

        console.log('Users generated. Populating Events catalog...');

        // 3. Generate robust Events mapped tightly to the Admin User
        const eventsToSeed = [
            {
                _id: new mongoose.Types.ObjectId("507f1f77bcf86cd799439011"), // Bound to your frontend
                name: "Tech Summit 2026",
                description: "Join the brightest minds in tech for a revolutionary 2-day conference covering AI, Web Development, and Cyber Security.",
                date: new Date("2026-10-12"),
                time: "09:00 AM",
                location: "San Francisco Convention Center, CA",
                category: "technology",
                max_capacity: 500,
                current_capacity: 0,
                price: 299,
                image_url: "https://via.placeholder.com/800x400?text=Tech+Summit",
                created_by: adminUserId
            },
            {
                _id: new mongoose.Types.ObjectId("507f1f77bcf86cd799439012"), // Bound to your frontend
                name: "Summer Music Fest",
                description: "An unforgettable weekend of live music featuring top Indie Rock and Electronic artists.",
                date: new Date("2026-07-04"),
                time: "12:00 PM",
                location: "Zilker Park - Austin, TX",
                category: "music",
                max_capacity: 2000,
                current_capacity: 0,
                price: 150,
                image_url: "https://via.placeholder.com/800x400?text=Music+Fest",
                created_by: adminUserId
            },
            {
                _id: new mongoose.Types.ObjectId("507f1f77bcf86cd799439013"), // Bound to your frontend
                name: "Global Art Expo",
                description: "Discover contemporary masterpieces from emerging sculptors and renowned painters globally.",
                date: new Date("2026-11-20"),
                time: "10:00 AM",
                location: "The Met - New York, NY",
                category: "arts",
                max_capacity: 300,
                current_capacity: 0,
                price: 75,
                image_url: "https://via.placeholder.com/800x400?text=Art+Expo",
                created_by: adminUserId
            }
        ];

        await Event.insertMany(eventsToSeed);

        // 4. (Optional) Auto-register our dummy user to an event so we have immediate Dashboard data
        console.log('Generating dummy registration data...');
        const dummyRegistration = {
            user_id: createdUsers[1]._id,
            event_id: eventsToSeed[0]._id, // John Doe registering for Tech Summit
            ticket_quantity: 2,
            special_requirements: "Wheelchair accessibility required near stage",
            status: "confirmed"
        };
        await Registration.create(dummyRegistration);

        // Update the event's capacity slightly since John Doe claimed 2
        await Event.findByIdAndUpdate(eventsToSeed[0]._id, { current_capacity: 2 });

        console.log('--- ALL MOCK DATA SEEDED INTO MONGODB ATLAS DIFFERENT COLLECTIONS SUCCESSFULLY ---');
        process.exit();
    } catch (error) {
        console.error('Seed Error:', error);
        process.exit(1);
    }
};

seedDatabase();
