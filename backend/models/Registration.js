import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    participant_name: { type: String },
    participant_email: { type: String },
    participant_phone: { type: String },
    registration_date: { type: Date, default: Date.now },
    ticket_quantity: { type: Number, required: true, min: 1 },
    special_requirements: { type: String },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' }
}, { timestamps: true });

registrationSchema.index({ user_id: 1, event_id: 1 }, { unique: true });

export default mongoose.model('Registration', registrationSchema);
