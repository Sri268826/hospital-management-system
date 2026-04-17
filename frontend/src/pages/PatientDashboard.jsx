import { useState, useEffect } from 'react';
import { 
  getPatient, listDoctors, addAppointment, getPatientAppointments, 
  getPatientPrescriptions, getPatientDiagnosis, getPatientBill 
} from '../services/api';

export default function PatientDashboard() {
  const [patient, setPatient] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [bills, setBills] = useState([]);
  
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  
  // Booking Form
  const [bookForm, setBookForm] = useState({ doctor_id: '', appointment_date: '', reason: '' });
  const [bookingMsg, setBookingMsg] = useState('');

  // We get the stored user from localstorage (passed implicitly if we want, but local cache works)
  const authUser = JSON.parse(localStorage.getItem('authUser') || '{}');
  const patientId = authUser.id;

  useEffect(() => {
    if (patientId) loadAllData();
  }, [patientId]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [pd, dr, ap, pr, lr, bl] = await Promise.allSettled([
        getPatient(patientId),
        listDoctors(),
        getPatientAppointments(patientId),
        getPatientPrescriptions(patientId),
        getPatientDiagnosis(patientId),
        getPatientBill(patientId)
      ]);
      if (pd.status === 'fulfilled') setPatient(pd.value.data);
      if (dr.status === 'fulfilled') setDoctors(dr.value.data);
      if (ap.status === 'fulfilled') setAppointments(ap.value.data);
      if (pr.status === 'fulfilled') setPrescriptions(pr.value.data);
      if (lr.status === 'fulfilled') setLabReports(lr.value.data);
      if (bl.status === 'fulfilled') setBills(Math.abs(bl.value.data.total_amount) > 0 ? [bl.value.data] : []); // Formatting it into a list for standard table map
    } catch (e) {
      console.error("Failed loading patient dashboard:", e);
    }
    setLoading(false);
  };

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      await addAppointment({ patient_id: patientId, ...bookForm });
      setBookingMsg('Appointment booked successfully!');
      setBookForm({ doctor_id: '', appointment_date: '', reason: '' });
      // Reload appointments
      const ap = await getPatientAppointments(patientId);
      setAppointments(ap.data);
    } catch {
      setBookingMsg('Error booking appointment');
    }
    setTimeout(() => setBookingMsg(''), 3000);
  };

  if (loading) {
    return <div className="flex justify-center py-20"><div className="w-8 h-8 rounded-full border-2 border-slate-700 border-t-blue-500 animate-spin"></div></div>;
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '🏠' },
    { id: 'book', label: 'Book Appointment', icon: '📅' },
    { id: 'history', label: 'Medical History', icon: '📁' },
    { id: 'billing', label: 'Billing & Payments', icon: '💳' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-8 border border-slate-700/50 relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white mb-2">Welcome Back, {patient?.name || authUser.name}</h2>
          <p className="text-slate-400">Patient ID: <span className="text-cyan-400 font-mono text-sm ml-1">P{String(patientId).padStart(4,'0')}</span></p>
          <div className="flex gap-4 mt-6">
            <div className="bg-slate-900/50 rounded-xl px-4 py-2 border border-slate-700/50">
              <span className="text-slate-400 text-xs block mb-0.5">Upcoming Appointments</span>
              <span className="text-white font-semibold text-lg">{appointments.filter(a => a.status === 'scheduled').length}</span>
            </div>
            <div className="bg-slate-900/50 rounded-xl px-4 py-2 border border-slate-700/50">
              <span className="text-slate-400 text-xs block mb-0.5">Active Prescriptions</span>
              <span className="text-white font-semibold text-lg">{prescriptions.length}</span>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 p-8 text-8xl opacity-5 mix-blend-overlay">🏥</div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-2 bg-slate-800/30 p-1.5 rounded-2xl w-fit border border-slate-700/30">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === t.id ? 'bg-slate-700 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {/* Overview & Appointments */}
      {activeTab === 'overview' && (
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-800/50 rounded-3xl border border-slate-700/50 p-6">
              <h3 className="text-white font-medium mb-4 flex items-center gap-2"><span>📅</span> Your Appointments</h3>
              {appointments.length > 0 ? (
                <div className="space-y-3">
                  {appointments.map(app => (
                    <div key={app.id} className="bg-slate-900/50 rounded-2xl p-4 border border-slate-700/30">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-white font-medium">Dr. {app.doctor_name}</p>
                          <p className="text-blue-400 text-xs">{new Date(app.appointment_date).toLocaleString()}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                           app.status === 'scheduled' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 
                           app.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                           'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}>
                          {app.status}
                        </span>
                      </div>
                      <p className="text-slate-400 text-sm border-t border-slate-800 pt-2">{app.reason}</p>
                    </div>
                  ))}
                </div>
              ) : <p className="text-slate-500 text-sm text-center py-6">No appointments found</p>}
            </div>

            <div className="bg-slate-800/50 rounded-3xl border border-slate-700/50 p-6">
              <h3 className="text-white font-medium mb-4 flex items-center gap-2"><span>👨‍⚕️</span> Available Doctors</h3>
              <div className="space-y-3">
                {doctors.filter(d => d.available).map(doc => (
                  <div key={doc.id} className="bg-slate-900/50 rounded-2xl p-4 flex items-center justify-between border border-slate-700/30">
                    <div>
                      <p className="text-white font-medium">Dr. {doc.name}</p>
                      <p className="text-slate-400 text-xs">{doc.specialization}</p>
                    </div>
                    <button onClick={() => { setBookForm({...bookForm, doctor_id: doc.id}); setActiveTab('book'); }}
                       className="px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 text-xs font-semibold rounded-lg transition-colors border border-blue-500/20">
                      Book View
                    </button>
                  </div>
                ))}
              </div>
            </div>
         </div>
      )}

      {/* Book */}
      {activeTab === 'book' && (
        <div className="max-w-xl mx-auto bg-slate-800/50 rounded-3xl border border-slate-700/50 p-8">
           <h3 className="text-white font-semibold text-lg mb-6 text-center">Book a New Appointment</h3>
           {bookingMsg && <div className={`p-4 rounded-xl text-sm mb-6 ${bookingMsg.includes('Error') ? 'bg-red-500/10 text-red-400 border text-center border-red-500/20' : 'text-center border border-emerald-500/20 bg-emerald-500/10 text-emerald-400'}`}>{bookingMsg}</div>}
           <form onSubmit={handleBook} className="space-y-5">
             <div>
               <label className="text-slate-400 text-xs mb-1.5 block">Select Doctor *</label>
               <select required value={bookForm.doctor_id} onChange={e => setBookForm({...bookForm, doctor_id: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition">
                 <option value="">-- Choose a doctor --</option>
                 {doctors.filter(d => d.available).map(d => (
                   <option key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</option>
                 ))}
               </select>
             </div>
             <div>
               <label className="text-slate-400 text-xs mb-1.5 block">Date & Time *</label>
               <input required type="datetime-local" value={bookForm.appointment_date} onChange={e => setBookForm({...bookForm, appointment_date: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition" />
             </div>
             <div>
               <label className="text-slate-400 text-xs mb-1.5 block">Reason for Visit *</label>
               <textarea required value={bookForm.reason} onChange={e => setBookForm({...bookForm, reason: e.target.value})} rows="3"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition resize-none" placeholder="Briefly describe your symptoms..."></textarea>
             </div>
             <button type="submit" className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:opacity-90 text-white font-semibold rounded-xl transition shadow-lg shadow-blue-500/20">
               Confirm Booking
             </button>
           </form>
        </div>
      )}

      {/* History (Prescriptions & Lab Reports) */}
      {activeTab === 'history' && (
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-800/50 rounded-3xl border border-slate-700/50 p-6">
              <h3 className="text-white font-medium mb-4 flex items-center gap-2"><span>💊</span> Virtual Prescriptions</h3>
              {prescriptions.length > 0 ? (
                <div className="space-y-3">
                  {prescriptions.map((p, idx) => (
                    <div key={idx} className="bg-slate-900/50 rounded-2xl p-4 border border-slate-700/30">
                      <p className="text-white text-sm font-medium leading-relaxed">{p.medicines}</p>
                      <p className="text-slate-400 text-xs mt-2 border-t border-slate-800 pt-2">{new Date(p.created_at || Date.now()).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              ) : <p className="text-slate-500 text-sm text-center py-6">No prescriptions found</p>}
            </div>

            <div className="bg-slate-800/50 rounded-3xl border border-slate-700/50 p-6">
              <h3 className="text-white font-medium mb-4 flex items-center gap-2"><span>🔬</span> Lab Reports</h3>
              {labReports.length > 0 ? (
                <div className="space-y-3">
                  {labReports.map((lr) => (
                    <div key={lr.id} className="bg-slate-900/50 rounded-2xl p-4 border border-slate-700/30">
                      <div className="flex justify-between items-start mb-2">
                         <p className="text-white text-sm font-medium">{lr.test_name}</p>
                         <span className="text-emerald-400 text-xs font-semibold uppercase">{lr.status}</span>
                      </div>
                      <p className="text-slate-400 text-sm bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-xs">{lr.result || "Pending analysis..."}</p>
                    </div>
                  ))}
                </div>
              ) : <p className="text-slate-500 text-sm text-center py-6">No lab reports on file</p>}
            </div>
         </div>
      )}

      {/* Billing */}
      {activeTab === 'billing' && (
         <div className="bg-slate-800/50 rounded-3xl border border-slate-700/50 overflow-hidden">
            <div className="p-6 border-b border-slate-700/30 flex justify-between items-center">
              <h3 className="text-white font-medium flex items-center gap-2"><span>🧾</span> Billing Ledger</h3>
            </div>
            <table className="w-full">
              <thead className="bg-slate-900/50 text-left">
                <tr>
                  <th className="px-6 py-4 text-slate-400 text-xs font-medium tracking-wider">Date</th>
                  <th className="px-6 py-4 text-slate-400 text-xs font-medium tracking-wider">Description</th>
                  <th className="px-6 py-4 text-slate-400 text-xs font-medium tracking-wider text-right">Amount ($)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {bills.length > 0 ? bills.map((b, i) => (
                  <tr key={i} className="hover:bg-slate-700/10">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{new Date().toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-sm text-white">Consolidated Medical Bill</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-400 font-medium text-right">${b.total_amount}</td>
                  </tr>
                )) : <tr><td colSpan="3" className="px-6 py-8 text-center text-slate-500 text-sm">No billing records found.</td></tr>}
              </tbody>
            </table>
         </div>
      )}
    </div>
  );
}
