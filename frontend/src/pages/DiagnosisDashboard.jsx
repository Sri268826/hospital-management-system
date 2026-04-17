import { useState } from 'react';
import { getPatientDiagnosis, addDiagnosticTest, updateDiagnosticTest, listDoctors } from '../services/api';

export default function DiagnosisDashboard() {
  const [patientId, setPatientId] = useState('');
  const [data, setData] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [form, setForm] = useState({ doctor: '', test_name: '', result: '', status: 'pending', test_fee: '' });

  const loadData = async () => {
    if (!patientId.trim()) return;
    setLoading(true); setError(''); setData(null); setSuccessMsg('');
    try {
      const [diag, docs] = await Promise.all([getPatientDiagnosis(patientId), listDoctors()]);
      setData(diag.data);
      setDoctors(docs.data);
    } catch {
      setError('Patient not found.');
    }
    setLoading(false);
  };

  const handleAddTest = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDiagnosticTest(patientId, { ...form, test_fee: parseFloat(form.test_fee) || 0 });
      setSuccessMsg('Test added successfully!');
      setForm({ doctor: '', test_name: '', result: '', status: 'pending', test_fee: '' });
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(JSON.stringify(err.response?.data) || 'Failed to add test');
    }
    setLoading(false);
  };

  const handleUpdateStatus = async (testId, newStatus, result) => {
    try {
      await updateDiagnosticTest(testId, { status: newStatus, result });
      setSuccessMsg('Test updated!');
      await loadData();
    } catch {
      setError('Failed to update test status');
    }
  };

  const statusColors = { pending: 'bg-yellow-500/20 text-yellow-400', completed: 'bg-emerald-500/20 text-emerald-400' };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-5 flex gap-3 items-end">
        <div className="flex-1">
          <label className="text-slate-400 text-xs mb-1 block">Patient ID</label>
          <input
            value={patientId}
            onChange={e => setPatientId(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && loadData()}
            placeholder="Enter Patient ID..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-orange-500 transition"
          />
        </div>
        <button
          onClick={loadData} disabled={loading}
          className="px-6 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:opacity-90 disabled:opacity-50 text-white font-medium rounded-xl text-sm transition"
        >
          {loading ? 'Loading...' : 'Load Patient'}
        </button>
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl px-4 py-3">{error}</div>}
      {successMsg && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm rounded-xl px-4 py-3">✅ {successMsg}</div>}

      {data && (
        <div className="space-y-6">
          <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-5 flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold">{data.patient_name}</h3>
              <p className="text-slate-400 text-sm">Token #{data.token_number} · {data.diagnostic_tests.length} test(s)</p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-5 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-xl text-sm font-medium hover:opacity-90 transition"
            >
              + Add Test
            </button>
          </div>

          {showForm && (
            <div className="bg-slate-800/50 rounded-2xl border border-orange-500/30 p-6">
              <h4 className="text-white font-medium mb-4">Add Diagnostic Test</h4>
              <form onSubmit={handleAddTest} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">Test Name *</label>
                    <input required value={form.test_name} onChange={e => setForm({...form, test_name: e.target.value})}
                      placeholder="e.g. Blood Count (CBC)"
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-orange-500" />
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">Test Fee (₹)</label>
                    <input type="number" value={form.test_fee} onChange={e => setForm({...form, test_fee: e.target.value})}
                      placeholder="0.00"
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-orange-500" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">Doctor</label>
                    <select value={form.doctor} onChange={e => setForm({...form, doctor: e.target.value})}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-orange-500">
                      <option value="">Select Doctor</option>
                      {doctors.map(d => <option key={d.id} value={d.id}>Dr. {d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs mb-1 block">Status</label>
                    <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-orange-500">
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Result</label>
                  <textarea value={form.result} onChange={e => setForm({...form, result: e.target.value})}
                    placeholder="Test results (fill when completed)..." rows={2}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-orange-500 resize-none" />
                </div>
                <div className="flex gap-3">
                  <button type="submit" disabled={loading} className="flex-1 py-3 bg-gradient-to-r from-orange-600 to-amber-600 text-white font-semibold rounded-xl transition hover:opacity-90">
                    {loading ? 'Saving...' : 'Save Test'}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 bg-slate-700 text-white rounded-xl hover:bg-slate-600 transition">Cancel</button>
                </div>
              </form>
            </div>
          )}

          <div className="space-y-3">
            {data.diagnostic_tests.length === 0 ? (
              <div className="bg-slate-800/30 rounded-2xl border border-slate-700/50 p-12 text-center">
                <div className="text-4xl mb-3">🔬</div>
                <p className="text-slate-400">No diagnostic tests ordered for this patient.</p>
              </div>
            ) : data.diagnostic_tests.map(test => (
              <div key={test.id} className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-5 hover:border-orange-500/30 transition">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-white font-medium">{test.test_name}</h4>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColors[test.status]}`}>
                        {test.status === 'pending' ? '⏳ Pending' : '✅ Completed'}
                      </span>
                    </div>
                    {test.doctor_name && <p className="text-slate-400 text-xs mb-1">Ordered by: Dr. {test.doctor_name}</p>}
                    {test.result && <p className="text-slate-300 text-sm bg-slate-900/50 rounded-lg p-3 mt-2">Result: {test.result}</p>}
                    <div className="flex items-center gap-4 mt-2">
                      <p className="text-slate-500 text-xs">{new Date(test.conducted_at).toLocaleDateString()}</p>
                      {test.test_fee > 0 && <p className="text-orange-400 text-xs font-medium">₹{test.test_fee}</p>}
                    </div>
                  </div>
                  {test.status === 'pending' && (
                    <button
                      onClick={() => {
                        const result = prompt('Enter test result:');
                        if (result !== null) handleUpdateStatus(test.id, 'completed', result);
                      }}
                      className="ml-4 px-4 py-2 bg-slate-700 hover:bg-emerald-600 text-white rounded-xl text-xs transition"
                    >
                      Mark Complete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
