import express from 'express';
import { createRegistration, getUserRegistrations, getEventRegistrations, updateRegistration, cancelRegistration } from '../controllers/registrationController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createRegistration);
router.get('/user/:userId', protect, getUserRegistrations);
router.get('/event/:eventId', protect, admin, getEventRegistrations);
router.route('/:id').put(protect, updateRegistration).delete(protect, cancelRegistration);

export default router;
