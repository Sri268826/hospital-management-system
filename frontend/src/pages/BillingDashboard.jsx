import { useState } from 'react';
import { getPatientBill, updatePatientBill } from '../services/api';

export default function BillingDashboard() {
  const [patientId, setPatientId] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [medicineEdit, setMedicineEdit] = useState('');
  const [editMode, setEditMode] = useState(false);

  const loadBill = async () => {
    if (!patientId.trim()) return;
    setLoading(true); setError(''); setData(null); setSuccessMsg('');
    try {
      const res = await getPatientBill(patientId);
      setData(res.data);
      setMedicineEdit(res.data.bill.medicine_cost);
    } catch { setError('Patient not found.'); }
    setLoading(false);
  };

  const handleUpdateMedicine = async () => {
    setLoading(true);
    try {
      await updatePatientBill(patientId, { consultation_fee: data.bill.consultation_fee, lab_charges: data.bill.lab_charges, medicine_cost: parseFloat(medicineEdit) || 0 });
      setSuccessMsg('Bill updated!'); setEditMode(false);
      await loadBill();
    } catch { setError('Failed to update bill'); }
    setLoading(false);
  };

  const handleMarkPaid = async () => {
    setLoading(true);
    try {
      await updatePatientBill(patientId, { status: 'paid' });
      setSuccessMsg('Bill marked as paid!'); await loadBill();
    } catch { setError('Failed to update status'); }
    setLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-5 flex gap-3 items-end">
        <div className="flex-1">
          <label className="text-slate-400 text-xs mb-1 block">Patient ID</label>
          <input value={patientId} onChange={e => setPatientId(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && loadBill()}
            placeholder="Enter Patient ID to view bill..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-pink-500 transition" />
        </div>
        <button onClick={loadBill} disabled={loading}
          className="px-6 py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:opacity-90 disabled:opacity-50 text-white font-medium rounded-xl text-sm transition">
          {loading ? 'Loading...' : 'Generate Bill'}
        </button>
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl px-4 py-3">{error}</div>}
      {successMsg && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm rounded-xl px-4 py-3">✅ {successMsg}</div>}

      {data && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-slate-800/50 rounded-2xl border border-slate-700/50 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-white font-bold text-lg">{data.bill.patient_name}</h3>
                <p className="text-slate-400 text-sm">Token #{data.bill.patient_token} · Invoice #{data.bill.id}</p>
              </div>
              <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${data.bill.status === 'paid' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                {data.bill.status === 'paid' ? '✅ PAID' : '⏳ PENDING'}
              </span>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-slate-900/50 rounded-xl px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-violet-500/20 flex items-center justify-center">👨‍⚕️</span>
                  <div><p className="text-white text-sm font-medium">Doctor Consultation</p><p className="text-slate-400 text-xs">Clinical visit fee</p></div>
                </div>
                <p className="text-white font-semibold">₹{parseFloat(data.bill.consultation_fee).toFixed(2)}</p>
              </div>
              <div className="bg-slate-900/50 rounded-xl px-5 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-orange-500/20 flex items-center justify-center">🔬</span>
                    <div><p className="text-white text-sm font-medium">Laboratory Charges</p><p className="text-slate-400 text-xs">{data.breakdown.laboratory.tests.length} test(s)</p></div>
                  </div>
                  <p className="text-white font-semibold">₹{parseFloat(data.bill.lab_charges).toFixed(2)}</p>
                </div>
                {data.breakdown.laboratory.tests.length > 0 && (
                  <div className="mt-3 pl-12 space-y-1">
                    {data.breakdown.laboratory.tests.map((t, i) => (
                      <div key={i} className="flex justify-between text-xs">
                        <span className="text-slate-400">{t.name}</span>
                        <span className="text-slate-300">₹{t.fee.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between bg-slate-900/50 rounded-xl px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-green-500/20 flex items-center justify-center">💊</span>
                  <div><p className="text-white text-sm font-medium">Medicine Costs</p><p className="text-slate-400 text-xs">{data.breakdown.medicines.prescriptions.length} prescription(s)</p></div>
                </div>
                {editMode ? (
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 text-sm">₹</span>
                    <input type="number" value={medicineEdit} onChange={e => setMedicineEdit(e.target.value)}
                      className="w-24 bg-slate-800 border border-green-500/50 rounded-lg px-2 py-1 text-white text-sm focus:outline-none" />
                    <button onClick={handleUpdateMedicine} className="text-emerald-400 text-xs">Save</button>
                    <button onClick={() => setEditMode(false)} className="text-slate-400 text-xs">Cancel</button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <p className="text-white font-semibold">₹{parseFloat(data.bill.medicine_cost).toFixed(2)}</p>
                    <button onClick={() => setEditMode(true)} className="text-slate-400 hover:text-white text-xs">✏️</button>
                  </div>
                )}
              </div>
              <div className="border-t border-slate-700 pt-3">
                <div className="flex items-center justify-between bg-gradient-to-r from-pink-600/20 to-rose-600/20 border border-pink-500/30 rounded-xl px-5 py-4">
                  <p className="text-white font-bold text-lg">Total Amount</p>
                  <p className="text-pink-400 font-bold text-2xl">₹{parseFloat(data.bill.total).toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-5">
              <h4 className="text-white font-medium mb-4 text-sm">Prescribed Medicines</h4>
              {data.breakdown.medicines.prescriptions.length === 0 ? (
                <p className="text-slate-500 text-sm">No medicines prescribed</p>
              ) : (
                <ul className="space-y-2">
                  {data.breakdown.medicines.prescriptions.map((m, i) => (
                    <li key={i} className="flex items-center gap-2 text-slate-300 text-sm">
                      <span className="w-5 h-5 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center text-xs">{i+1}</span>
                      {m}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {data.bill.status === 'pending' && (
              <button onClick={handleMarkPaid} disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-green-600 hover:opacity-90 disabled:opacity-50 text-white font-bold rounded-xl transition text-sm">
                ✅ Mark as Paid
              </button>
            )}
            <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-4">
              <p className="text-slate-400 text-xs">Generated: {new Date(data.bill.created_at).toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
