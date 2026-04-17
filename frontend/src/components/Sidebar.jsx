import { NavLink } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'Patient', icon: '🏥', color: 'from-blue-500 to-cyan-500', roles: ['patient', 'admin'] },
  { path: '/doctor', label: 'Doctor', icon: '👨‍⚕️', color: 'from-violet-500 to-purple-500', roles: ['doctor', 'admin'] },
  { path: '/appointments', label: 'Appointments', icon: '📅', color: 'from-yellow-500 to-amber-500', roles: ['admin', 'billing'] },
  { path: '/pharmacy', label: 'Pharmacy', icon: '💊', color: 'from-green-500 to-emerald-500', roles: ['pharmacy', 'admin'] },
  { path: '/diagnosis', label: 'Diagnosis', icon: '🔬', color: 'from-orange-500 to-amber-500', roles: ['lab', 'admin'] },
  { path: '/billing', label: 'Billing', icon: '🧾', color: 'from-pink-500 to-rose-500', roles: ['billing', 'admin'] },
  { path: '/admin', label: 'Admin', icon: '⚙️', color: 'from-slate-500 to-gray-500', roles: ['admin'] },
];

export default function Sidebar({ isOpen, setIsOpen, handleLogout, authUser }) {
  // Filter nav items based on user role
  const visibleNavItems = navItems.filter(item => authUser && item.roles.includes(authUser.role));

  return (
    <aside className={`w-64 h-screen bg-slate-900 border-r border-slate-700/50 flex flex-col fixed left-0 top-0 z-50 transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      {/* Logo */}
      <div className="p-6 border-b border-slate-700/50 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-xl shadow-lg shadow-blue-500/30">
            ⚕️
          </div>
          <div>
            <h1 className="font-bold text-white text-sm leading-tight">Hospital</h1>
            <p className="text-slate-400 text-xs">Management System</p>
          </div>
        </div>
        <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white p-1 lg:hidden">
          ✕
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {visibleNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            onClick={() => setIsOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? `bg-gradient-to-r ${item.color} text-white shadow-lg`
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            <span className="font-medium text-sm">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-700/50">
        <div className="flex items-center bg-slate-800/50 rounded-xl p-3 mb-3 border border-slate-700/50">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white uppercase mr-3">
            {authUser?.name?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-white text-sm font-medium truncate">{authUser?.name}</p>
            <p className="text-slate-400 text-xs capitalize truncate">{authUser?.role}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10 rounded-xl transition">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
          Log Out
        </button>
      </div>
    </aside>
  );
}
