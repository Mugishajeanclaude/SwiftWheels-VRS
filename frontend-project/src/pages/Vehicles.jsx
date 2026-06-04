import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const statusColors = {
  available: 'bg-green-100 text-green-800',
  rented: 'bg-blue-100 text-blue-800',
  reserved: 'bg-yellow-100 text-yellow-800',
  maintenance: 'bg-red-100 text-red-800'
};

export default function Vehicles() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ plate_number: '', brand: '', model: '', year: '', vehicle_type: '', purchase_price: '', status: 'available' });
  const [error, setError] = useState('');

  const fetchVehicles = async () => {
    try {
      const params = search ? { search } : {};
      const res = await api.get('/vehicles', { params });
      setVehicles(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchVehicles(); }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm({ plate_number: '', brand: '', model: '', year: '', vehicle_type: '', purchase_price: '', status: 'available' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (v) => {
    setEditing(v);
    setForm({ plate_number: v.plate_number, brand: v.brand, model: v.model, year: v.year, vehicle_type: v.vehicle_type, purchase_price: v.purchase_price, status: v.status });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, year: Number(form.year), purchase_price: Number(form.purchase_price) };
      if (editing) {
        await api.put(`/vehicles/${editing._id}`, payload);
      } else {
        await api.post('/vehicles', payload);
      }
      setShowModal(false);
      fetchVehicles();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure?')) return;
    try {
      await api.delete(`/vehicles/${id}`);
      fetchVehicles();
    } catch (err) { alert(err.response?.data?.message || 'Delete failed'); }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const formatPrice = (p) => Number(p).toLocaleString('en-RW') + ' RWF';

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Vehicles</h2>
        <div className="flex gap-3">
          <input type="text" placeholder="Search vehicles..." value={search} onChange={e => setSearch(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-full sm:w-64" />
          {isAdmin && <button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg whitespace-nowrap transition-colors">+ Add Vehicle</button>}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="text-left px-4 py-3">Plate #</th>
                <th className="text-left px-4 py-3">Brand</th>
                <th className="text-left px-4 py-3">Model</th>
                <th className="text-left px-4 py-3">Year</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Type</th>
                <th className="text-right px-4 py-3 hidden lg:table-cell">Price</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-center px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {vehicles.map(v => (
                <tr key={v._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{v.plate_number}</td>
                  <td className="px-4 py-3 text-gray-600">{v.brand}</td>
                  <td className="px-4 py-3 text-gray-600">{v.model}</td>
                  <td className="px-4 py-3 text-gray-600">{v.year}</td>
                  <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">{v.vehicle_type}</td>
                  <td className="px-4 py-3 text-gray-600 text-right hidden lg:table-cell">{formatPrice(v.purchase_price)}</td>
                  <td className="px-4 py-3 text-center"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[v.status] || 'bg-gray-100 text-gray-800'}`}>{v.status}</span></td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex justify-center gap-2">
                      {isAdmin && <button onClick={() => openEdit(v)} className="text-blue-600 hover:text-blue-800 text-xs font-medium">Edit</button>}
                      {isAdmin && <button onClick={() => handleDelete(v._id)} className="text-red-600 hover:text-red-800 text-xs font-medium">Delete</button>}
                      {!isAdmin && <span className="text-gray-400 text-xs">View only</span>}
                    </div>
                  </td>
                </tr>
              ))}
              {vehicles.length === 0 && (
                <tr><td colSpan={8} className="text-center py-8 text-gray-400">No vehicles found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{editing ? 'Edit Vehicle' : 'Add Vehicle'}</h3>
            {error && <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {['plate_number', 'brand', 'model', 'vehicle_type'].map(field => (
                  <div key={field}>
                    <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">{field.replace(/_/g, ' ')}</label>
                    <input type="text" name={field} value={form[field]} onChange={handleChange} required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                  <input type="number" name="year" value={form.year} onChange={handleChange} required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Price</label>
                  <input type="number" name="purchase_price" value={form.purchase_price} onChange={handleChange} required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select name="status" value={form.status} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                  <option value="available">Available</option>
                  <option value="rented">Rented</option>
                  <option value="reserved">Reserved</option>
                  <option value="maintenance">Maintenance</option>
                </select>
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
