import { useLocation } from 'react-router-dom';

const titles = {
  '/': { label: 'Patient Dashboard', icon: '🏥', sub: 'Register patients & view information' },
  '/doctor': { label: 'Doctor Dashboard', icon: '👨‍⚕️', sub: 'View patient history & register doctors' },
  '/appointments': { label: 'Appointments Dashboard', icon: '📅', sub: 'Book and manage patient appointments' },
  '/pharmacy': { label: 'Pharmacy Dashboard', icon: '💊', sub: 'Retrieve and manage patient prescriptions' },
  '/diagnosis': { label: 'Diagnosis Dashboard', icon: '🔬', sub: 'Manage diagnostic tests & results' },
  '/billing': { label: 'Billing Dashboard', icon: '🧾', sub: 'View consolidated patient bills' },
  '/admin': { label: 'Admin Dashboard', icon: '⚙️', sub: 'System overview & statistics' },
};

export default function Navbar({ toggleSidebar }) {
  const location = useLocation();
  const current = titles[location.pathname] || titles['/'];

  return (
    <header className="h-16 bg-slate-900/80 backdrop-blur-sm border-b border-slate-700/50 flex items-center px-6 sticky top-0 z-30">
      <div 
        className="flex items-center gap-4 cursor-pointer hover:opacity-80 transition group"
        onClick={toggleSidebar}
      >
        <button className="text-slate-400 group-hover:text-white transition focus:outline-none">
           <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
           </svg>
        </button>
        <div className="flex items-center gap-3">
          <span className="text-2xl">{current.icon}</span>
          <div>
            <h2 className="text-white font-semibold text-sm leading-tight">{current.label}</h2>
            <p className="text-slate-400 text-xs hidden sm:block">{current.sub}</p>
          </div>
        </div>
      </div>
      <div className="ml-auto flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
        <span className="text-slate-400 text-xs">System Active</span>
      </div>
    </header>
  );
}
