const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  plate_number: { type: String, required: true, unique: true, trim: true },
  brand: { type: String, required: true, trim: true },
  model: { type: String, required: true, trim: true },
  year: { type: Number, required: true },
  vehicle_type: { type: String, required: true, trim: true },
  purchase_price: { type: Number, required: true },
  status: { type: String, required: true, enum: ['available', 'rented', 'reserved', 'maintenance'], default: 'available' }
}, { timestamps: true });

module.exports = mongoose.model('Vehicle', vehicleSchema);
