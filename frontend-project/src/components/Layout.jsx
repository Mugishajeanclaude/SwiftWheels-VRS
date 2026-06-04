import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
    }`;

  const navItems = [
    { to: '/', label: 'Dashboard' },
    { to: '/customers', label: 'Customers' },
    { to: '/vehicles', label: 'Vehicles' },
    { to: '/reservations', label: 'Reservations' },
    { to: '/report', label: 'Report' },
  ];

  return (
    <div className="min-h-screen flex bg-gray-100 overflow-x-hidden">
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-gray-900 transform transition-transform lg:translate-x-0 lg:static lg:inset-auto flex-shrink-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-700">
          <h1 className="text-xl font-bold text-white">SwiftWheels VRS</h1>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white text-2xl">&times;</button>
        </div>
        <nav className="mt-6 px-3 space-y-2">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass} onClick={() => setSidebarOpen(false)}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        <header className="bg-white shadow-sm h-16 flex items-center justify-between px-4 sticky top-0 z-20">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-600 hover:text-gray-900 text-2xl flex-shrink-0">☰</button>
          <div className="flex items-center gap-2 ml-auto min-w-0">
            <span className="text-sm text-gray-600 truncate max-w-[120px] sm:max-w-none">
              {user?.username} <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">{user?.role}</span>
            </span>
            <button onClick={handleLogout} className="text-sm bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg transition-colors flex-shrink-0">Logout</button>
          </div>
        </header>
        <main className="flex-1 p-3 sm:p-6 min-w-0">
          <Outlet />
        </main>
      </div>

      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />}
    </div>
  );
}
