const mongoose = require('mongoose');

const reservationRentalSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  reservation_date: { type: Date, default: Date.now },
  start_date: { type: Date, required: true },
  end_date: { type: Date, required: true },
  reservation_status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  rental_date: { type: Date },
  return_date: { type: Date },
  rental_fee: { type: Number, default: 0 },
  rental_status: { type: String, enum: ['not_started', 'active', 'completed', 'cancelled'], default: 'not_started' }
}, { timestamps: true });

module.exports = mongoose.model('ReservationRental', reservationRentalSchema);
