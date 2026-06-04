const ReservationRental = require('../models/ReservationRental');

exports.reservationRental = async (req, res) => {
  try {
    const reservations = await ReservationRental.find().populate('customer').populate('vehicle').sort({ createdAt: -1 });
    const reportData = reservations.map(r => ({
      customer_full_name: r.customer?.full_name || 'N/A',
      customer_national_id: r.customer?.national_id || 'N/A',
      customer_phone: r.customer?.phone || 'N/A',
      vehicle_plate_number: r.vehicle?.plate_number || 'N/A',
      vehicle_brand: r.vehicle?.brand || 'N/A',
      vehicle_model: r.vehicle?.model || 'N/A',
      vehicle_year: r.vehicle?.year || 'N/A',
      vehicle_type: r.vehicle?.vehicle_type || 'N/A',
      reservation_date: r.reservation_date,
      start_date: r.start_date,
      end_date: r.end_date,
      reservation_status: r.reservation_status,
      rental_date: r.rental_date,
      rental_fee: r.rental_fee,
      rental_status: r.rental_status
    }));
    res.json(reportData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
