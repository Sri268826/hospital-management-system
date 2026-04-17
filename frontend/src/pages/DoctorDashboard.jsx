import { useState, useEffect } from 'react';
import { getPatientHistory, addDoctorNote, addPrescription, listAppointments } from '../services/api';

export default function DoctorDashboard() {
  const [patientId, setPatientId] = useState('');
  const [history, setHistory] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [noteForm, setNoteForm] = useState({ notes: '', recommend_test: false, test_recommendation: '' });
  const [prescForm, setPrescForm] = useState({ medicine_name: '', dosage: '', duration: '', instructions: '' });
  const [activeTab, setActiveTab] = useState('appointments');
  const [successMsg, setSuccessMsg] = useState('');

  const authUser = JSON.parse(localStorage.getItem('authUser') || '{}');

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const res = await listAppointments();
      const myApts = res.data.filter(a => a.doctor === authUser.id);
      setAppointments(myApts);
    } catch (err) {
      console.error(err);
    }
  };

  const loadHistory = async () => {
    if (!patientId.trim()) return;
    setLoading(true); setError(''); setHistory(null); setSuccessMsg('');
    try {
      const hist = await getPatientHistory(patientId);
      setHistory(hist.data);
      setActiveTab('history');
    } catch {
      setError('Patient not found. Check the ID and try again.');
    }
    setLoading(false);
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await addDoctorNote({ ...noteForm, doctor: authUser.id, patient: parseInt(patientId) });
      setSuccessMsg('Note & lab test request added successfully!');
      setNoteForm({ notes: '', recommend_test: false, test_recommendation: '' });
      await loadHistory();
    } catch (err) {
      setError(JSON.stringify(err.response?.data) || 'Failed to add note');
    }
    setLoading(false);
  };

  const handleAddPrescription = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await addPrescription({ ...prescForm, doctor: authUser.id, patient: parseInt(patientId) });
      setSuccessMsg('Prescription sent to pharmacy!');
      setPrescForm({ medicine_name: '', dosage: '', duration: '', instructions: '' });
      await loadHistory();
    } catch (err) {
      setError(JSON.stringify(err.response?.data) || 'Failed to add prescription');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-900 to-slate-900 rounded-3xl p-8 border border-slate-700/50 flex justify-between items-center overflow-hidden relative">
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white mb-1">Dr. {authUser.name}</h2>
          <p className="text-violet-300 text-sm font-medium">{authUser.specialization}</p>
        </div>
        <div className="absolute -top-4 -right-4 text-9xl opacity-5 mix-blend-overlay">👨‍⚕️</div>
      </div>

      {/* Tabs Menu */}
      <div className="flex gap-2 bg-slate-800/30 p-1 rounded-xl w-fit">
        <button onClick={() => setActiveTab('appointments')} className={`px-5 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'appointments' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}>
          📅 My Appointments
        </button>
        <button onClick={() => setActiveTab('history')} className={`px-5 py-2 rounded-lg text-sm font-medium transition ${['history', 'notes', 'prescriptions'].includes(activeTab) ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}>
          🔍 Patient Lookup & Actions
        </button>
      </div>

      {activeTab === 'appointments' && (
        <div className="bg-slate-800/50 rounded-3xl border border-slate-700/50 p-6">
          <h3 className="text-white font-medium mb-4 flex items-center gap-2"><span>📅</span> Today's Appointments</h3>
          {appointments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {appointments.map(app => (
                <div key={app.id} className="bg-slate-900/50 rounded-2xl p-5 border border-slate-700/30 hover:border-violet-500/50 transition">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="text-white font-semibold flex items-center gap-2">
                         {app.patient_name} <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-md font-mono">P{String(app.patient).padStart(4,'0')}</span>
                      </p>
                      <p className="text-violet-400 text-xs font-medium mt-1">{new Date(app.appointment_date).toLocaleString()}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${app.status === 'scheduled' ? 'bg-blue-500/10 text-blue-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                      {app.status}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm bg-slate-950 p-3 rounded-xl border border-slate-800">{app.reason}</p>
                  <button onClick={() => { setPatientId(app.patient); loadHistory(); }} 
                    className="mt-4 w-full py-2 bg-violet-600/20 hover:bg-violet-600/40 text-violet-300 font-medium text-xs rounded-xl transition">
                    Load Medical History
                  </button>
                </div>
              ))}
            </div>
          ) : <p className="text-slate-500 text-sm text-center py-6">No appointments booked for you today.</p>}
        </div>
      )}

      {['history', 'notes', 'prescriptions'].includes(activeTab) && (
        <div className="space-y-6">
          {/* Patient Search */}
          <div className="bg-slate-800/50 rounded-3xl border border-slate-700/50 p-6 flex gap-3 items-end">
            <div className="flex-1">
              <label className="text-slate-400 text-xs mb-1 block">Search Patient by ID</label>
              <input value={patientId} onChange={e => setPatientId(e.target.value)} onKeyDown={e => e.key === 'Enter' && loadHistory()}
                placeholder="Enter Patient ID (e.g. 1)"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-violet-500 transition" />
            </div>
            <button onClick={loadHistory} disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:opacity-90 disabled:opacity-50 text-white font-medium rounded-xl text-sm transition h-12">
              {loading ? 'Searching...' : 'Load Patient'}
            </button>
          </div>

          {error && <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">{error}</div>}
          {successMsg && <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm rounded-xl">✅ {successMsg}</div>}

          {history && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
               {/* Left Column: Patient Profile & Mini-tabs */}
               <div className="xl:col-span-1 space-y-4">
                 <div className="bg-slate-800/50 rounded-3xl border border-slate-700/50 p-6 text-center pt-8">
                   <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-3xl font-bold text-white mb-4 shadow-lg shadow-violet-500/20">
                     {history.patient.name[0].toUpperCase()}
                   </div>
                   <h3 className="text-white font-semibold text-lg">{history.patient.name}</h3>
                   <div className="mt-4 space-y-2 text-sm text-left bg-slate-900/50 p-4 rounded-2xl border border-slate-700/30">
                     <p className="flex justify-between"><span className="text-slate-500">Age:</span> <span className="text-white font-medium">{history.patient.age}</span></p>
                     <p className="flex justify-between"><span className="text-slate-500">Gender:</span> <span className="text-white font-medium">{history.patient.gender_display}</span></p>
                     <p className="flex justify-between"><span className="text-slate-500">System ID:</span> <span className="text-white font-mono font-medium tracking-wide">P{String(history.patient.patient_id).padStart(4,'0')}</span></p>
                   </div>
                 </div>

                 <div className="bg-slate-800/50 rounded-3xl border border-slate-700/50 p-3 flex flex-col gap-2">
                   <button onClick={() => setActiveTab('history')} className={`px-4 py-3 text-left rounded-xl text-sm font-medium transition ${activeTab === 'history' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-700/50'}`}>📋 Clinical History & History</button>
                   <button onClick={() => setActiveTab('notes')} className={`px-4 py-3 text-left rounded-xl text-sm font-medium transition ${activeTab === 'notes' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-700/50'}`}>📝 Add Diagnosis / Test</button>
                   <button onClick={() => setActiveTab('prescriptions')} className={`px-4 py-3 text-left rounded-xl text-sm font-medium transition ${activeTab === 'prescriptions' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-700/50'}`}>💊 Prescribe Medicine</button>
                 </div>
               </div>

               {/* Right Column: Dynamic Content */}
               <div className="xl:col-span-2">
                 {activeTab === 'history' && (
                   <div className="space-y-6">
                     <div className="bg-slate-800/50 rounded-3xl border border-slate-700/50 p-6">
                       <h4 className="text-white font-medium mb-4 flex items-center gap-2"><span>📝</span> Doctor Notes ({history.doctor_notes.length})</h4>
                       {history.doctor_notes.length === 0 ? <p className="text-slate-500 text-sm">No notes available.</p> : (
                         <div className="space-y-3">
                           {history.doctor_notes.map(n => (
                             <div key={n.id} className="bg-slate-900/50 rounded-2xl p-4 border border-slate-700/30">
                               <p className="text-white text-sm">{n.notes}</p>
                               <div className="flex gap-4 mt-3">
                                 <p className="text-slate-500 text-xs">Dr. {n.doctor_name}</p>
                                 <p className="text-slate-500 text-xs">{new Date(n.created_at).toLocaleDateString()}</p>
                               </div>
                               {n.recommend_test && <div className="mt-3 bg-orange-500/10 border border-orange-500/20 px-3 py-2 rounded-xl"><p className="text-xs text-orange-400"><span className="font-bold uppercase tracking-wider">Requested Lab Test:</span> {n.test_recommendation}</p></div>}
                             </div>
                           ))}
                         </div>
                       )}
                     </div>
                     <div className="bg-slate-800/50 rounded-3xl border border-slate-700/50 p-6">
                       <h4 className="text-white font-medium mb-4 flex items-center gap-2"><span>💊</span> Prescriptions ({history.prescriptions.length})</h4>
                       {history.prescriptions.length === 0 ? <p className="text-slate-500 text-sm">No prescriptions.</p> : (
                         <div className="space-y-3">
                           {history.prescriptions.map(p => (
                             <div key={p.id} className="bg-slate-900/50 rounded-2xl p-4 border border-slate-700/30">
                               <p className="text-white font-medium text-sm">{p.medicine_name}</p>
                               <div className="flex gap-4 mt-2">
                                 <p className="text-slate-400 text-xs">Dose: {p.dosage}</p>
                                 <p className="text-slate-400 text-xs">Max: {p.duration}</p>
                               </div>
                               {p.instructions && <p className="text-slate-500 text-xs italic mt-2 bg-slate-950 p-2 rounded-lg">"{p.instructions}"</p>}
                             </div>
                           ))}
                         </div>
                       )}
                     </div>
                   </div>
                 )}

                 {activeTab === 'notes' && (
                   <div className="bg-slate-800/50 rounded-3xl border border-slate-700/50 p-8">
                     <h4 className="text-white font-medium mb-6 text-lg">Add Diagnosis & Request Lab Tests</h4>
                     <form onSubmit={handleAddNote} className="space-y-5">
                       <div>
                         <label className="text-slate-400 text-xs mb-1.5 block">Clinical Observations *</label>
                         <textarea required value={noteForm.notes} onChange={e => setNoteForm({...noteForm, notes: e.target.value})}
                           placeholder="Enter symptoms and diagnosis..." rows={4}
                           className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-violet-500 resize-none" />
                       </div>
                       <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/50">
                         <div className="flex items-center gap-3">
                           <input type="checkbox" id="recommend" checked={noteForm.recommend_test} onChange={e => setNoteForm({...noteForm, recommend_test: e.target.checked})}
                             className="w-4 h-4 accent-violet-500 rounded cursor-pointer" />
                           <label htmlFor="recommend" className="text-slate-300 text-sm font-medium cursor-pointer">Order Lab Diagnostics</label>
                         </div>
                         {noteForm.recommend_test && (
                           <input value={noteForm.test_recommendation} onChange={e => setNoteForm({...noteForm, test_recommendation: e.target.value})}
                             placeholder="Specify required tests (e.g., Complete Blood Count, X-Ray)" 
                             className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-orange-500 mt-4 transition" />
                         )}
                       </div>
                       <button type="submit" disabled={loading} className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:opacity-90 text-white font-semibold rounded-xl transition shadow-lg shadow-violet-500/20">
                         {loading ? 'Submitting...' : 'Save Patient Record'}
                       </button>
                     </form>
                   </div>
                 )}

                 {activeTab === 'prescriptions' && (
                   <div className="bg-slate-800/50 rounded-3xl border border-slate-700/50 p-8">
                     <h4 className="text-white font-medium mb-6 text-lg">Add New Prescription</h4>
                     <form onSubmit={handleAddPrescription} className="space-y-5">
                       <div>
                         <label className="text-slate-400 text-xs mb-1.5 block">Medicine Name *</label>
                         <input required value={prescForm.medicine_name} onChange={e => setPrescForm({...prescForm, medicine_name: e.target.value})}
                           placeholder="Digital / Pharmacy Name"
                           className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-violet-500" />
                       </div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                         <div>
                           <label className="text-slate-400 text-xs mb-1.5 block">Dosage</label>
                           <input value={prescForm.dosage} onChange={e => setPrescForm({...prescForm, dosage: e.target.value})} placeholder="e.g. 500mg, Twice daily"
                             className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-violet-500" />
                         </div>
                         <div>
                           <label className="text-slate-400 text-xs mb-1.5 block">Duration</label>
                           <input value={prescForm.duration} onChange={e => setPrescForm({...prescForm, duration: e.target.value})} placeholder="e.g. 7 Days"
                             className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-violet-500" />
                         </div>
                       </div>
                       <div>
                         <label className="text-slate-400 text-xs mb-1.5 block">Special Instructions</label>
                         <textarea value={prescForm.instructions} onChange={e => setPrescForm({...prescForm, instructions: e.target.value})} rows="2"
                           placeholder="e.g. Take after food"
                           className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-violet-500 resize-none" />
                       </div>
                       <button type="submit" disabled={loading} className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:opacity-90 text-white font-semibold rounded-xl transition shadow-lg shadow-violet-500/20">
                         {loading ? 'Submitting...' : 'Send to Pharmacy'}
                       </button>
                     </form>
                   </div>
                 )}

               </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
