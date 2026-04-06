import Event from '../models/Event.js';

export const getEvents = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        let query = {};
        if (req.query.category) query.category = req.query.category;
        
        if (req.query.startDate && req.query.endDate) {
            query.date = { $gte: new Date(req.query.startDate), $lte: new Date(req.query.endDate) };
        } else if (req.query.startDate) {
            query.date = { $gte: new Date(req.query.startDate) };
        }

        if (req.query.minPrice || req.query.maxPrice) {
            query.price = {};
            if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
            if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
        }

        const events = await Event.find(query).skip(skip).limit(limit);
        const total = await Event.countDocuments(query);

        res.json({ events, total, page, pages: Math.ceil(total / limit) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getEventById = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (event) res.json(event);
        else res.status(404).json({ message: 'Event not found' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createEvent = async (req, res) => {
    try {
        const { name, description, date, time, location, category, capacity, price, image_url } = req.body;
        
        if (new Date(date) < new Date()) {
            return res.status(400).json({ message: "Date must be in the future" });
        }
        if (price < 0) return res.status(400).json({ message: "Price must be positive" });

        const event = new Event({
            name, description, date, time, location, category,
            max_capacity: capacity, price, image_url,
            created_by: req.user._id
        });

        const createdEvent = await event.save();
        res.status(201).json(createdEvent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateEvent = async (req, res) => {
    try {
        const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (event) res.json(event);
        else res.status(404).json({ message: 'Event not found' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findByIdAndDelete(req.params.id);
        if (event) res.json({ message: 'Event removed' });
        else res.status(404).json({ message: 'Event not found' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const searchEvents = async (req, res) => {
    try {
        const q = req.query.q;
        const events = await Event.find({ $text: { $search: q } });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getEventsByCategory = async (req, res) => {
    try {
        const events = await Event.find({ category: req.params.category });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
