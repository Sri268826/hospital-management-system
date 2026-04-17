import { useState, useEffect } from 'react';
import { listPatients, listDoctors, listAppointments, addAppointment, updateAppointment } from '../services/api';

export default function AppointmentsDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const [form, setForm] = useState({
    patient: '',
    doctor: '',
    appointment_date: '',
    appointment_time: '',
    reason: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [aptRes, patRes, docRes] = await Promise.all([
        listAppointments(),
        listPatients(),
        listDoctors()
      ]);
      setAppointments(aptRes.data);
      setPatients(patRes.data);
      setDoctors(docRes.data);
    } catch (err) {
      setError('Failed to load appointments data');
    }
    setLoading(false);
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccessMsg('');
    try {
      await addAppointment(form);
      setSuccessMsg('Appointment booked successfully!');
      setForm({ patient: '', doctor: '', appointment_date: '', appointment_time: '', reason: '' });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.error || JSON.stringify(err.response?.data) || 'Failed to book appointment');
    }
    setLoading(false);
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await updateAppointment(id, { status: newStatus });
      await loadData();
    } catch (err) {
      setError('Failed to update status');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl px-4 py-3">{error}</div>}
      {successMsg && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm rounded-xl px-4 py-3">✅ {successMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Booking Form */}
        <div className="lg:col-span-1 bg-slate-800/50 rounded-2xl border border-slate-700/50 p-6">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center text-yellow-400">📅</span>
            Book Appointment
          </h3>
          <form onSubmit={handleBook} className="space-y-4">
            <div>
              <label className="text-slate-400 text-xs mb-1 block">Select Patient *</label>
              <select required value={form.patient} onChange={e => setForm({...form, patient: e.target.value})}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500">
                <option value="">-- Choose Patient --</option>
                {patients.map(p => <option key={p.patient_id} value={p.patient_id}>{p.name} (P{String(p.patient_id).padStart(4,'0')})</option>)}
              </select>
            </div>
            
            <div>
              <label className="text-slate-400 text-xs mb-1 block">Select Doctor *</label>
              <select required value={form.doctor} onChange={e => setForm({...form, doctor: e.target.value})}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500">
                <option value="">-- Choose Doctor --</option>
                {doctors.filter(d => d.available).map(d => <option key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-slate-400 text-xs mb-1 block">Date *</label>
                <input type="date" required value={form.appointment_date} onChange={e => setForm({...form, appointment_date: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500" />
              </div>
              <div>
                <label className="text-slate-400 text-xs mb-1 block">Time *</label>
                <input type="time" required value={form.appointment_time} onChange={e => setForm({...form, appointment_time: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500" />
              </div>
            </div>

            <div>
              <label className="text-slate-400 text-xs mb-1 block">Reason (Optional)</label>
              <input value={form.reason} onChange={e => setForm({...form, reason: e.target.value})}
                placeholder="Brief reason for visit"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-500" />
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-500 hover:to-amber-500 disabled:opacity-50 text-white font-semibold rounded-xl transition shadow-lg shadow-yellow-500/20">
              {loading ? 'Booking...' : 'Book Appointment'}
            </button>
          </form>
        </div>

        {/* Appointments List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-white font-semibold text-lg px-2">Upcoming & Recent Appointments</h3>
          
          {loading && appointments.length === 0 ? (
            <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-yellow-500 rounded-full animate-spin border-t-transparent"></div></div>
          ) : appointments.length === 0 ? (
            <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-10 text-center">
              <span className="text-4xl block mb-2">🗓️</span>
              <p className="text-slate-400">No appointments scheduled.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {appointments.map(apt => (
                <div key={apt.id} className="bg-slate-800/50 rounded-2xl border border-slate-700/50 flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-slate-700/50 flex justify-between items-start bg-slate-900/30">
                    <div>
                      <h4 className="text-white font-medium">{apt.patient_name}</h4>
                      <p className="text-slate-400 text-xs mt-0.5">with Dr. {apt.doctor_name} ({apt.doctor_specialization})</p>
                    </div>
                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full capitalize ${
                      apt.status === 'scheduled' ? 'bg-blue-500/20 text-blue-400' :
                      apt.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {apt.status}
                    </span>
                  </div>
                  <div className="p-4 flex-1">
                    <div className="flex justify-between items-center bg-slate-900/50 rounded-lg px-3 py-2">
                      <span className="text-slate-300 text-sm">📅 {apt.appointment_date}</span>
                      <span className="text-slate-300 text-sm">🕒 {apt.appointment_time}</span>
                    </div>
                    {apt.reason && <p className="text-slate-400 text-xs mt-3 bg-slate-900/30 p-2 rounded line-clamp-2">"{apt.reason}"</p>}
                  </div>
                  {apt.status === 'scheduled' && (
                    <div className="p-3 bg-slate-800 flex gap-2 border-t border-slate-700/50">
                      <button onClick={() => handleStatusUpdate(apt.id, 'completed')}
                        className="flex-1 py-1.5 text-xs font-medium text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-lg transition">
                        Mark Completed
                      </button>
                      <button onClick={() => handleStatusUpdate(apt.id, 'cancelled')}
                        className="flex-1 py-1.5 text-xs font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition">
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
