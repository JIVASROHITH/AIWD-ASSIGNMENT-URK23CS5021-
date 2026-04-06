import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

// Importing Routes
import authRouter from './routes/authRoutes.js';
import eventsRouter from './routes/eventRoutes.js';
import registrationsRouter from './routes/registrationRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middlewares ---

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path}`);
    next();
});

// --- Database Connection ---

const connectDB = async () => {
    try {
        const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/event-registration';
        await mongoose.connect(uri);
        console.log('MongoDB connection successful');
    } catch (error) {
        console.error('MongoDB connection failed:', error.message);
    }
};

connectDB();

// --- Live API Routes ---

app.use('/api/auth', authRouter);
app.use('/api/events', eventsRouter);
app.use('/api/registrations', registrationsRouter);


// --- Error Handling Middleware ---

app.use((err, req, res, next) => {
    console.error(`[Error] ${err.message}`);
    res.status(500).json({ success: false, message: 'Internal Server Error detected.', error: err.message });
});


// --- Server Startup & Teardown ---

const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

process.on('SIGINT', async () => {
    console.log('SIGINT signal received. Shutting down gracefully...');
    try {
        await mongoose.connection.close();
        console.log('MongoDB connection successfully closed.');
        process.exit(0);
    } catch (err) {
        console.error('Error during shutdown:', err);
        process.exit(1);
    }
});

export default app;
