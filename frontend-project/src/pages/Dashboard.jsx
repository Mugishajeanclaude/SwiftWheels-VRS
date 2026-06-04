import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState({ customers: 0, vehicles: 0, reservations: 0, activeRentals: 0 });

  useEffect(() => {
    Promise.all([
      api.get('/customers'),
      api.get('/vehicles'),
      api.get('/reservations')
    ]).then(([custRes, vehRes, resRes]) => {
      const reservations = resRes.data;
      setStats({
        customers: custRes.data.length,
        vehicles: vehRes.data.length,
        reservations: reservations.length,
        activeRentals: reservations.filter(r => r.rental_status === 'active').length
      });
    }).catch(() => {});
  }, []);

  const cards = [
    { label: 'Total Customers', value: stats.customers, color: 'bg-blue-500', icon: '👥' },
    { label: 'Total Vehicles', value: stats.vehicles, color: 'bg-green-500', icon: '🚗' },
    { label: 'Reservations', value: stats.reservations, color: 'bg-purple-500', icon: '📅' },
    { label: 'Active Rentals', value: stats.activeRentals, color: 'bg-orange-500', icon: '🔑' },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map(card => (
          <div key={card.label} className="bg-white rounded-xl shadow-sm p-6 flex items-center gap-4">
            <div className={`w-14 h-14 ${card.color} rounded-xl flex items-center justify-center text-2xl flex-shrink-0`}>{card.icon}</div>
            <div>
              <p className="text-3xl font-bold text-gray-800">{card.value}</p>
              <p className="text-sm text-gray-500">{card.label}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Welcome to SwiftWheels VRS</h3>
        <p className="text-gray-600">Manage your vehicle rental and reservation operations efficiently. Use the sidebar to navigate between Customers, Vehicles, Reservations, and Reports.</p>
      </div>
    </div>
  );
}
