import { useState } from 'react';
import { getPatientPrescriptions, getPatientBill, updatePatientBill } from '../services/api';

export default function PharmacyDashboard() {
  const [patientId, setPatientId] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadPrescriptions = async () => {
    if (!patientId.trim()) return;
    setLoading(true); setError(''); setData(null);
    try {
      const res = await getPatientPrescriptions(patientId);
      setData(res.data);
    } catch {
      setError('Patient not found or no prescriptions available.');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-5 flex gap-3 items-end">
        <div className="flex-1">
          <label className="text-slate-400 text-xs mb-1 block">Patient ID</label>
          <input
            value={patientId}
            onChange={e => setPatientId(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && loadPrescriptions()}
            placeholder="Enter Patient ID to retrieve prescriptions..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-green-500 transition"
          />
        </div>
        <button
          onClick={loadPrescriptions} disabled={loading}
          className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 hover:opacity-90 disabled:opacity-50 text-white font-medium rounded-xl text-sm transition"
        >
          {loading ? 'Loading...' : 'Get Prescriptions'}
        </button>
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl px-4 py-3">{error}</div>}

      {data && (
        <div className="space-y-6">
          <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold">{data.patient_name}</h3>
                <p className="text-slate-400 text-sm">Token #{data.token_number} · ID: P{String(data.patient_id).padStart(4,'0')}</p>
              </div>
              <div className="bg-green-500/20 text-green-400 px-4 py-2 rounded-xl text-sm font-medium">
                {data.prescriptions.length} Prescription{data.prescriptions.length !== 1 ? 's' : ''}
              </div>
            </div>
          </div>

          {data.prescriptions.length === 0 ? (
            <div className="bg-slate-800/30 rounded-2xl border border-slate-700/50 p-12 text-center">
              <div className="text-4xl mb-3">💊</div>
              <p className="text-slate-400">No prescriptions found for this patient.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {data.prescriptions.map((p, i) => (
                <div key={p.id} className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-5 hover:border-green-500/40 transition-all duration-200 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center text-green-400 font-bold text-sm">
                        {i + 1}
                      </div>
                      <h4 className="text-white font-semibold text-sm">{p.medicine_name}</h4>
                    </div>
                    {p.dosage && (
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-400 text-xs">Dosage</span>
                        <span className="text-white text-xs font-medium">{p.dosage}</span>
                      </div>
                    )}
                    {p.duration && (
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-400 text-xs">Duration</span>
                        <span className="text-white text-xs font-medium">{p.duration}</span>
                      </div>
                    )}
                    {p.instructions && (
                      <div className="mt-2 bg-slate-900/50 rounded-lg px-3 py-2">
                        <p className="text-slate-400 text-xs italic">{p.instructions}</p>
                      </div>
                    )}
                    {p.doctor_name && (
                      <p className="text-slate-500 text-xs mt-3">Prescribed by Dr. {p.doctor_name}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block mt-4">Medicine Cost (₹)</label>
                    <input 
                      type="number" 
                      id={`cost-${p.id}`} 
                      placeholder="Enter amount..." 
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 mb-2 focus:outline-none focus:border-green-500" 
                    />
                    <button onClick={async (e) => {
                       const costInput = document.getElementById(`cost-${p.id}`).value;
                       const cost = parseFloat(costInput) || 0;
                       
                       const btn = e.target;
                       btn.innerText = 'Dispensing...';
                       btn.disabled = true;

                       try {
                         // Fetch current bill to accumulate the cost
                         const billRes = await getPatientBill(patientId);
                         const currentCost = parseFloat(billRes.data.bill.medicine_cost) || 0;
                         
                         // Update with new accumulated cost
                         await updatePatientBill(patientId, { medicine_cost: currentCost + cost });
                         
                         btn.innerText = '✅ Dispensed & Billed';
                         btn.className = 'w-full py-2.5 mt-2 border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 font-medium text-xs rounded-xl transition';
                       } catch (err) {
                         alert("Failed to update patient bill.");
                         btn.innerText = 'Mark as Dispensed';
                         btn.disabled = false;
                       }
                    }} 
                    className="w-full py-2.5 mt-2 bg-slate-700 hover:bg-emerald-600 text-white font-medium text-xs rounded-xl transition">
                      Mark as Dispensed
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
