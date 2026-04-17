import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerPatient } from '../services/api';

export default function PatientRegistrationPage() {
  const [form, setForm] = useState({ name: '', password: '', age: '', gender: 'M', contact: '', address: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successId, setSuccessId] = useState(null);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await registerPatient({ ...form, age: parseInt(form.age) });
      setSuccessId(res.data.token_number);
      setTimeout(() => navigate('/login'), 5000);
    } catch (err) {
      setError(err.response?.data?.detail || JSON.stringify(err.response?.data) || 'Registration failed');
    }
    setLoading(false);
  };

  if (successId) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-emerald-500/10 border border-emerald-500/30 rounded-3xl p-8 text-center shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center text-3xl mb-4 text-emerald-400">✅</div>
          <h2 className="text-2xl font-bold text-emerald-400 mb-2">Registration Successful!</h2>
          <p className="text-slate-300 mb-6">Your token number is your ID for login.</p>
          <div className="bg-slate-900/80 rounded-xl p-4 border border-slate-700/50 mb-6">
            <p className="text-slate-400 text-sm mb-1">Your Login Token Number:</p>
            <p className="text-3xl font-mono font-bold text-white tracking-widest">{successId}</p>
          </div>
          <p className="text-slate-400 text-sm mb-6">Redirecting to login in 5 seconds...</p>
          <button onClick={() => navigate('/login')} className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl transition">
            Go to Login Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 py-12">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-2xl shadow-lg shadow-blue-500/30">🏥</div>
          <div>
            <h1 className="text-xl font-bold text-white">Patient Registration</h1>
            <p className="text-slate-400 text-sm">Create your hospital account</p>
          </div>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="text-slate-400 text-xs mb-1 block">Full Name *</label>
            <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Your full name"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition" />
          </div>

          <div>
            <label className="text-slate-400 text-xs mb-1 block">Password *</label>
            <input type="password" required value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="Create a strong password"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-slate-400 text-xs mb-1 block">Age *</label>
              <input required type="number" min="0" value={form.age} onChange={e => setForm({...form, age: e.target.value})} placeholder="Age"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition" />
            </div>
            <div>
              <label className="text-slate-400 text-xs mb-1 block">Gender *</label>
              <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition">
                <option value="M">Male</option><option value="F">Female</option><option value="O">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-slate-400 text-xs mb-1 block">Phone Number *</label>
            <input required type="tel" value={form.contact} onChange={e => setForm({...form, contact: e.target.value})} placeholder="Your phone number"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition" />
          </div>

          {error && <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-sm">{error}</div>}

          <button type="submit" disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:opacity-90 text-white font-semibold rounded-xl transition shadow-lg shadow-blue-500/20 mt-2">
            {loading ? 'Registering...' : 'Complete Registration'}
          </button>
        </form>
        
        <p className="mt-6 text-center text-slate-400 text-sm">
          Already have an account? <Link to="/login" className="text-blue-400 hover:text-blue-300">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
