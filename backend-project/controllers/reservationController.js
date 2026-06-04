const ReservationRental = require('../models/ReservationRental');

exports.list = async (req, res) => {
  try {
    const { search } = req.query;
    if (search) {
      const regex = new RegExp(search, 'i');
      const Customer = require('../models/Customer');
      const Vehicle = require('../models/Vehicle');
      const [matchedCustomers, matchedVehicles] = await Promise.all([
        Customer.find({ full_name: regex }).select('_id'),
        Vehicle.find({ plate_number: regex }).select('_id')
      ]);
      const customerIds = matchedCustomers.map(c => c._id);
      const vehicleIds = matchedVehicles.map(v => v._id);
      const reservations = await ReservationRental.find({
        $or: [{ customer: { $in: customerIds } }, { vehicle: { $in: vehicleIds } }]
      }).populate('customer').populate('vehicle').sort({ createdAt: -1 });
      return res.json(reservations);
    }
    const reservations = await ReservationRental.find().populate('customer').populate('vehicle').sort({ createdAt: -1 });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const reservation = await ReservationRental.findById(req.params.id).populate('customer').populate('vehicle');
    if (!reservation) return res.status(404).json({ message: 'Reservation not found' });
    res.json(reservation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const reservation = new ReservationRental(req.body);
    const saved = await reservation.save();
    const populated = await ReservationRental.findById(saved._id).populate('customer').populate('vehicle');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const reservation = await ReservationRental.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('customer').populate('vehicle');
    if (!reservation) return res.status(404).json({ message: 'Reservation not found' });
    res.json(reservation);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const reservation = await ReservationRental.findByIdAndDelete(req.params.id);
    if (!reservation) return res.status(404).json({ message: 'Reservation not found' });
    res.json({ message: 'Reservation deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
