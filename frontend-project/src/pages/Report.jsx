import { useState } from 'react';
import api from '../services/api';

export default function Report() {
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await api.get('/report/reservation-rental');
      setReport(res.data);
      setFetched(true);
    } catch (err) {
      alert('Failed to fetch report');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => window.print();

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-GB') : '-';

  const formatPrice = (p) => Number(p || 0).toLocaleString('en-RW') + ' RWF';

  return (
    <div className="max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Customer Vehicle Reservation & Rental Report</h2>
        <div className="flex gap-3 print:hidden">
          <button onClick={fetchReport} disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2 rounded-lg transition-colors">
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
          {fetched && report.length > 0 && (
            <button onClick={handlePrint}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors">
              🖨 Print
            </button>
          )}
        </div>
      </div>

      {!fetched && !loading && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-400">
          Click "Generate Report" to view the reservation and rental report
        </div>
      )}

      {loading && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-400">
          Loading report data...
        </div>
      )}

      {fetched && !loading && report.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-400">
          No reservation data found
        </div>
      )}

      {fetched && report.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm">
          <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[1100px]">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="text-left px-3 py-3 whitespace-nowrap">Customer</th>
                  <th className="text-left px-3 py-3 whitespace-nowrap">National ID</th>
                  <th className="text-left px-3 py-3 whitespace-nowrap">Phone</th>
                  <th className="text-left px-3 py-3 whitespace-nowrap">Plate #</th>
                  <th className="text-left px-3 py-3 whitespace-nowrap">Brand</th>
                  <th className="text-left px-3 py-3 whitespace-nowrap">Model</th>
                  <th className="text-left px-3 py-3 whitespace-nowrap">Year</th>
                  <th className="text-left px-3 py-3 whitespace-nowrap">Type</th>
                  <th className="text-left px-3 py-3 whitespace-nowrap">Res. Date</th>
                  <th className="text-left px-3 py-3 whitespace-nowrap">Start</th>
                  <th className="text-left px-3 py-3 whitespace-nowrap">End</th>
                  <th className="text-center px-3 py-3 whitespace-nowrap">Res. Status</th>
                  <th className="text-left px-3 py-3 whitespace-nowrap">Rental Date</th>
                  <th className="text-right px-3 py-3 whitespace-nowrap">Fee</th>
                  <th className="text-center px-3 py-3 whitespace-nowrap">Rental Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {report.map((r, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-3 py-3 font-medium text-gray-800 whitespace-nowrap">{r.customer_full_name}</td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">{r.customer_national_id}</td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">{r.customer_phone}</td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">{r.vehicle_plate_number}</td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">{r.vehicle_brand}</td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">{r.vehicle_model}</td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">{r.vehicle_year}</td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">{r.vehicle_type}</td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">{formatDate(r.reservation_date)}</td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">{formatDate(r.start_date)}</td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">{formatDate(r.end_date)}</td>
                    <td className="px-3 py-3 text-center whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        r.reservation_status === 'confirmed' ? 'bg-green-100 text-green-800' :
                        r.reservation_status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>{r.reservation_status}</span>
                    </td>
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap">{r.rental_date ? formatDate(r.rental_date) : '-'}</td>
                    <td className="px-3 py-3 text-right whitespace-nowrap">{formatPrice(r.rental_fee)}</td>
                    <td className="px-3 py-3 text-center whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        r.rental_status === 'active' ? 'bg-blue-100 text-blue-800' :
                        r.rental_status === 'completed' ? 'bg-green-100 text-green-800' :
                        r.rental_status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>{r.rental_status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
