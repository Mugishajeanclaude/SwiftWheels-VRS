const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Customer = require('./models/Customer');
const Vehicle = require('./models/Vehicle');
const ReservationRental = require('./models/ReservationRental');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Customer.deleteMany({});
    await Vehicle.deleteMany({});
    await ReservationRental.deleteMany({});

    const salt = await bcrypt.genSalt(10);
    const admin = await User.create({ username: 'admin', password: await bcrypt.hash('admin123', salt), role: 'admin' });
    const staff = await User.create({ username: 'staff', password: await bcrypt.hash('staff123', salt), role: 'staff' });
    console.log('\n=== DEFAULT USER ACCOUNTS ===');
    console.log('Admin: username="admin", password="admin123"');
    console.log('Staff: username="staff", password="staff123"');
    console.log('==============================\n');

    const customers = await Customer.insertMany([
      { full_name: 'Jean Claude Mugisha', national_id: '1199780123456789', phone: '+250788123456', email: 'mugisha.jc@email.com', address: 'Kigali, Rwanda' },
      { full_name: 'Alice Uwimana', national_id: '1199780987654321', phone: '+250788654321', email: 'alice.u@email.com', address: 'Kigali, Rwanda' },
      { full_name: 'Bob Habimana', national_id: '1199780111222333', phone: '+250788111222', email: 'bob.h@email.com', address: 'Musanze, Rwanda' }
    ]);
    console.log('Customers created:', customers.length);

    const vehicles = await Vehicle.insertMany([
      { plate_number: 'RAA 001B', brand: 'Toyota', model: 'Corolla', year: 2022, vehicle_type: 'Sedan', purchase_price: 25000000, status: 'available' },
      { plate_number: 'RAA 002B', brand: 'Honda', model: 'CR-V', year: 2023, vehicle_type: 'SUV', purchase_price: 45000000, status: 'available' },
      { plate_number: 'RAA 003B', brand: 'Toyota', model: 'Hilux', year: 2021, vehicle_type: 'Pickup', purchase_price: 38000000, status: 'rented' },
      { plate_number: 'RAA 004B', brand: 'Suzuki', model: 'Swift', year: 2024, vehicle_type: 'Hatchback', purchase_price: 18000000, status: 'available' }
    ]);
    console.log('Vehicles created:', vehicles.length);

    const reservations = await ReservationRental.insertMany([
      {
        customer: customers[0]._id, vehicle: vehicles[1]._id,
        reservation_date: new Date('2026-06-01'), start_date: new Date('2026-06-10'), end_date: new Date('2026-06-15'),
        reservation_status: 'confirmed', rental_date: new Date('2026-06-10'), return_date: new Date('2026-06-15'),
        rental_fee: 300000, rental_status: 'completed'
      },
      {
        customer: customers[1]._id, vehicle: vehicles[0]._id,
        reservation_date: new Date('2026-06-02'), start_date: new Date('2026-06-12'), end_date: new Date('2026-06-14'),
        reservation_status: 'confirmed', rental_date: new Date('2026-06-12'),
        rental_fee: 150000, rental_status: 'active'
      },
      {
        customer: customers[2]._id, vehicle: vehicles[2]._id,
        reservation_date: new Date('2026-06-03'), start_date: new Date('2026-06-20'), end_date: new Date('2026-06-25'),
        reservation_status: 'pending', rental_fee: 200000, rental_status: 'not_started'
      }
    ]);
    console.log('Reservations created:', reservations.length);

    console.log('Seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();
