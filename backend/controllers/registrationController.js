import Registration from '../models/Registration.js';
import Event from '../models/Event.js';

export const createRegistration = async (req, res) => {
    try {
        const { event_id, ticket_quantity, special_requirements } = req.body;
        const user_id = req.user._id;

        const event = await Event.findById(event_id);
        if (!event) return res.status(404).json({ message: 'Event not found' });

        if (!event.checkAvailability(ticket_quantity)) {
            return res.status(400).json({ message: 'Not enough capacity available' });
        }

        const exactMatch = await Registration.findOne({ user_id, event_id });
        if (exactMatch && exactMatch.status === 'confirmed') {
             return res.status(400).json({ message: 'User already registered for this event' });
        }

        const registration = new Registration({ 
            user_id, 
            event_id, 
            ticket_quantity, 
            special_requirements,
            participant_name: req.user.name,
            participant_email: req.user.email,
            participant_phone: req.user.phone || "N/A"
        });
        await registration.save();

        event.current_capacity += ticket_quantity;
        await event.save();

        res.status(201).json(registration);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getUserRegistrations = async (req, res) => {
    try {
        const registrations = await Registration.find({ user_id: req.params.userId }).populate('event_id');
        res.json(registrations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getEventRegistrations = async (req, res) => {
    try {
        const registrations = await Registration.find({ event_id: req.params.eventId }).populate('user_id', 'name email');
        res.json(registrations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const cancelRegistration = async (req, res) => {
    try {
        const registration = await Registration.findById(req.params.id);
        if (!registration) return res.status(404).json({ message: 'Registration not found' });

        const event = await Event.findById(registration.event_id);
        
        registration.status = 'cancelled';
        await registration.save();
        
        if (event) {
            event.current_capacity -= registration.ticket_quantity;
            await event.save();
        }

        // Logic to dispatch cancellation email typically goes here
        console.log(`Sending cancellation email to User ID: ${registration.user_id}`);

        res.json({ message: 'Registration cancelled successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateRegistration = async (req, res) => {
    try {
        const { ticket_quantity, special_requirements } = req.body;
        const registration = await Registration.findById(req.params.id);
        
        if (!registration) return res.status(404).json({ message: 'Registration not found' });

        const event = await Event.findById(registration.event_id);

        if (ticket_quantity !== undefined) {
            const diff = ticket_quantity - registration.ticket_quantity;
            if (event && !event.checkAvailability(diff)) {
                return res.status(400).json({ message: 'Not enough capacity to increase tickets' });
            }
            if (event) {
                event.current_capacity += diff;
                await event.save();
            }
            registration.ticket_quantity = ticket_quantity;
        }

        if (special_requirements !== undefined) registration.special_requirements = special_requirements;

        await registration.save();
        res.json(registration);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
