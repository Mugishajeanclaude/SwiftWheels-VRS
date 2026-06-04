import { useState, useEffect } from 'react';
import api from '../services/api';

const statusStyles = {
  reservation_status: { pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800' },
  rental_status: { not_started: 'bg-gray-100 text-gray-800', active: 'bg-blue-100 text-blue-800', completed: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800' }
};

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    customer: '', vehicle: '', start_date: '', end_date: '',
    reservation_status: 'pending', rental_date: '', return_date: '',
    rental_fee: '', rental_status: 'not_started'
  });
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const params = search ? { search } : {};
      const [resRes, custRes, vehRes] = await Promise.all([
        api.get('/reservations', { params }),
        api.get('/customers'),
        api.get('/vehicles')
      ]);
      setReservations(resRes.data);
      setCustomers(custRes.data);
      setVehicles(vehRes.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm({ customer: '', vehicle: '', start_date: '', end_date: '', reservation_status: 'pending', rental_date: '', return_date: '', rental_fee: '', rental_status: 'not_started' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({
      customer: r.customer?._id || '', vehicle: r.vehicle?._id || '',
      start_date: r.start_date?.split('T')[0] || '', end_date: r.end_date?.split('T')[0] || '',
      reservation_status: r.reservation_status,
      rental_date: r.rental_date?.split('T')[0] || '', return_date: r.return_date?.split('T')[0] || '',
      rental_fee: r.rental_fee || '', rental_status: r.rental_status
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, rental_fee: Number(form.rental_fee) };
      if (editing) {
        await api.put(`/reservations/${editing._id}`, payload);
      } else {
        await api.post('/reservations', payload);
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure?')) return;
    try { await api.delete(`/reservations/${id}`); fetchData(); }
    catch (err) { alert(err.response?.data?.message || 'Delete failed'); }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-GB') : '-';

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Reservations & Rentals</h2>
        <div className="flex gap-3">
          <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-full sm:w-64" />
          <button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg whitespace-nowrap transition-colors">+ New</button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[750px]">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="text-left px-4 py-3">Customer</th>
                <th className="text-left px-4 py-3">Vehicle</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Start</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">End</th>
                <th className="text-center px-4 py-3">Res. Status</th>
                <th className="text-center px-4 py-3">Rental Status</th>
                <th className="text-right px-4 py-3 hidden lg:table-cell">Fee</th>
                <th className="text-center px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reservations.map(r => (
                <tr key={r._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{r.customer?.full_name || 'N/A'}</td>
                  <td className="px-4 py-3 text-gray-600">{r.vehicle?.plate_number || 'N/A'}</td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{formatDate(r.start_date)}</td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{formatDate(r.end_date)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyles.reservation_status[r.reservation_status]}`}>{r.reservation_status}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyles.rental_status[r.rental_status]}`}>{r.rental_status}</span>
                  </td>
                  <td className="px-4 py-3 text-right hidden lg:table-cell">{Number(r.rental_fee || 0).toLocaleString('en-RW')} RWF</td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => openEdit(r)} className="text-blue-600 hover:text-blue-800 text-xs font-medium">Edit</button>
                      <button onClick={() => handleDelete(r._id)} className="text-red-600 hover:text-red-800 text-xs font-medium">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {reservations.length === 0 && (
                <tr><td colSpan={8} className="text-center py-8 text-gray-400">No reservations found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{editing ? 'Edit Reservation' : 'New Reservation'}</h3>
            {error && <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                  <select name="customer" value={form.customer} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="">Select customer</option>
                    {customers.map(c => <option key={c._id} value={c._id}>{c.full_name} ({c.national_id})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle</label>
                  <select name="vehicle" value={form.vehicle} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="">Select vehicle</option>
                    {vehicles.map(v => <option key={v._id} value={v._id}>{v.plate_number} - {v.brand} {v.model}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input type="date" name="start_date" value={form.start_date} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input type="date" name="end_date" value={form.end_date} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reservation Status</label>
                  <select name="reservation_status" value={form.reservation_status} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rental Status</label>
                  <select name="rental_status" value={form.rental_status} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="not_started">Not Started</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rental Date</label>
                  <input type="date" name="rental_date" value={form.rental_date} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Return Date</label>
                  <input type="date" name="return_date" value={form.return_date} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rental Fee (RWF)</label>
                <input type="number" name="rental_fee" value={form.rental_fee} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">{editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
