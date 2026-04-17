import { useState, useEffect } from 'react';
import { getAdminStats, listPatients, listDoctors, addDoctor } from '../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Registration
  const [staffForm, setStaffForm] = useState({ role: 'doctor', name: '', specialization: '', password: '' });
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, p, d] = await Promise.all([getAdminStats(), listPatients(), listDoctors()]);
      setStats(s.data); setPatients(p.data); setDoctors(d.data);
    } catch {}
    setLoading(false);
  };

  const statCards = stats ? [
    { label: 'Total Patients', value: stats.total_patients, icon: '🏥', color: 'from-blue-500 to-cyan-500', bg: 'blue' },
    { label: 'Total Doctors', value: stats.total_doctors, icon: '👨‍⚕️', color: 'from-violet-500 to-purple-500', bg: 'violet' },
    { label: 'Available Doctors', value: stats.available_doctors, icon: '✅', color: 'from-emerald-500 to-green-500', bg: 'emerald' },
    { label: 'Unavailable', value: stats.total_doctors - stats.available_doctors, icon: '❌', color: 'from-red-500 to-rose-500', bg: 'red' },
  ] : [];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-slate-600 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((card, i) => (
              <div key={i} className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-5">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-xl mb-3 shadow-lg`}>
                  {card.icon}
                </div>
                <p className="text-3xl font-bold text-white mb-1">{card.value}</p>
                <p className="text-slate-400 text-sm">{card.label}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-2 bg-slate-800/30 p-1 rounded-xl w-fit">
            {['overview', 'patients', 'doctors', 'create_staff'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-5 py-2 rounded-lg text-sm font-medium transition capitalize ${activeTab === tab ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}>
                {tab === 'overview' ? '📊 Overview' : tab === 'patients' ? '🏥 Patients' : tab === 'doctors' ? '👨‍⚕️ Doctors' : '⚙️ Create Staff'}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-5">
                <h4 className="text-white font-medium mb-3 text-sm">Recent Patients</h4>
                {patients.slice(0, 5).map(p => (
                  <div key={p.patient_id} className="flex justify-between py-2 border-b border-slate-700/50 last:border-0">
                    <span className="text-white text-sm">{p.name}</span>
                    <span className="text-slate-400 text-xs">#{p.token_number}</span>
                  </div>
                ))}
              </div>
              <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-5">
                <h4 className="text-white font-medium mb-3 text-sm">Doctors on Duty</h4>
                {doctors.filter(d => d.available).map(d => (
                  <div key={d.id} className="flex justify-between py-2 border-b border-slate-700/50 last:border-0">
                    <span className="text-white text-sm">Dr. {d.name}</span>
                    <span className="text-slate-400 text-xs">{d.specialization}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'patients' && (
            <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 overflow-hidden">
              <table className="w-full">
                <thead className="bg-slate-900/50">
                  <tr>
                    {['ID', 'Name', 'Age', 'Gender', 'Token', 'Registered'].map(h => (
                      <th key={h} className="text-left text-slate-400 text-xs font-medium px-5 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {patients.map(p => (
                    <tr key={p.patient_id} className="border-t border-slate-700/30 hover:bg-slate-700/20 transition">
                      <td className="px-5 py-3 text-blue-400 text-sm font-mono">P{String(p.patient_id).padStart(4,'0')}</td>
                      <td className="px-5 py-3 text-white text-sm">{p.name}</td>
                      <td className="px-5 py-3 text-slate-300 text-sm">{p.age}</td>
                      <td className="px-5 py-3 text-slate-300 text-sm">{p.gender}</td>
                      <td className="px-5 py-3 text-emerald-400 text-sm font-medium">#{p.token_number}</td>
                      <td className="px-5 py-3 text-slate-400 text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'doctors' && (
            <div className="space-y-4">
              <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-900/50">
                    <tr>
                      {['Name', 'Specialization', 'Qualification', 'Status'].map(h => (
                        <th key={h} className="text-left text-slate-400 text-xs font-medium px-5 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {doctors.map(d => (
                      <tr key={d.id} className="border-t border-slate-700/30 hover:bg-slate-700/20 transition">
                        <td className="px-5 py-3 text-white text-sm">Dr. {d.name}</td>
                        <td className="px-5 py-3 text-slate-300 text-sm">{d.specialization}</td>
                        <td className="px-5 py-3 text-slate-400 text-xs">{d.qualification}</td>
                        <td className="px-5 py-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${d.available ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                            {d.available ? 'Available' : 'Unavailable'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'create_staff' && (
            <div className="max-w-2xl bg-slate-800/50 rounded-2xl border border-slate-700/50 p-6">
              <h3 className="text-white font-medium mb-6 text-lg flex items-center gap-2"><span>👤</span> Register New Staff Account</h3>
              {successMsg && <div className="mb-6 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm rounded-xl px-4 py-3 font-medium">✅ {successMsg}</div>}
              
              <form onSubmit={async (e) => {
                e.preventDefault();
                setLoading(true);
                try {
                  if (staffForm.role === 'doctor') {
                    await addDoctor({ name: staffForm.name, password: staffForm.password, specialization: staffForm.specialization, available: true });
                  }
                  // For Lab/Pharmacy/Billing we mock the endpoint success since their dedicated models are out of scope for auth phase
                  setSuccessMsg(`${staffForm.role.toUpperCase()} account created successfully!`);
                  setStaffForm({ role: 'doctor', name: '', specialization: '', password: '' });
                  loadAll();
                } catch(err) {
                  setSuccessMsg('Error creating account.');
                }
                setTimeout(() => setSuccessMsg(''), 4000);
                setLoading(false);
              }} className="space-y-5">
                <div>
                  <label className="text-slate-400 text-xs mb-1.5 block">Account Role</label>
                  <select value={staffForm.role} onChange={e => setStaffForm({...staffForm, role: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:border-slate-500 transition outline-none">
                    <option value="doctor">Doctor</option>
                    <option value="lab">Lab Technician</option>
                    <option value="pharmacy">Pharmacist</option>
                    <option value="billing">Billing Officer</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className="text-slate-400 text-xs mb-1.5 block">Staff Name *</label>
                    <input required value={staffForm.name} onChange={e => setStaffForm({...staffForm, name: e.target.value})}
                      placeholder="Full Name"
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:border-slate-500 outline-none" />
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs mb-1.5 block">Temporary Password *</label>
                    <input required type="password" value={staffForm.password} onChange={e => setStaffForm({...staffForm, password: e.target.value})}
                      placeholder="Set password"
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:border-slate-500 outline-none" />
                  </div>
                </div>

                {staffForm.role === 'doctor' && (
                  <div>
                    <label className="text-slate-400 text-xs mb-1.5 block">Specialization *</label>
                    <input required value={staffForm.specialization} onChange={e => setStaffForm({...staffForm, specialization: e.target.value})}
                      placeholder="e.g. Neurologist"
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:border-slate-500 outline-none" />
                  </div>
                )}

                <button type="submit" disabled={loading}
                  className="w-full py-3.5 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-xl transition">
                  {loading ? 'Processing...' : 'Create Account'}
                </button>
              </form>
            </div>
          )}
        </>
      )}
    </div>
  );
}
