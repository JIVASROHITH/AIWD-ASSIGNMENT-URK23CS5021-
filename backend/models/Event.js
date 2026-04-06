import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    location: { type: String, required: true },
    category: { type: String, required: true },
    max_capacity: { type: Number, required: true },
    current_capacity: { type: Number, default: 0 },
    price: { type: Number, required: true },
    image_url: { type: String },
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

eventSchema.methods.checkAvailability = function(qty) {
    return (this.max_capacity - this.current_capacity) >= qty;
};

// Indexes
eventSchema.index({ category: 1 });
eventSchema.index({ date: 1 });
eventSchema.index({ name: 'text', description: 'text' });

export default mongoose.model('Event', eventSchema);
