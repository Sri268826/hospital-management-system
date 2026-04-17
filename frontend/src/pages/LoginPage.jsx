import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../services/api';

export default function LoginPage({ setAuthUser }) {
  const [role, setRole] = useState('patient');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await loginUser({ role, id: userId, password });
      const user = res.data;
      setAuthUser(user);
      localStorage.setItem('authUser', JSON.stringify(user));
      
      // Redirect based on role
      if (user.role === 'patient') navigate('/');
      else if (user.role === 'doctor') navigate('/doctor');
      else if (user.role === 'admin') navigate('/admin');
      else navigate(`/${user.role}`); // e.g. /pharmacy, /billing
      
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid credentials');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-3xl shadow-lg shadow-blue-500/30 mb-4">
            ⚕️
          </div>
          <h1 className="text-2xl font-bold text-white">Hospital Manager</h1>
          <p className="text-slate-400 text-sm mt-1">Please sign in to your dashboard</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="text-slate-400 text-xs mb-1.5 block">Select Role</label>
            <select value={role} onChange={e => setRole(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition">
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
              <option value="lab">Lab Staff</option>
              <option value="pharmacy">Pharmacy Staff</option>
              <option value="billing">Billing Staff</option>
              <option value="admin">System Admin</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 text-xs mb-1.5 block">
              {role === 'patient' ? 'Token Number' : role === 'admin' ? 'Username' : role === 'doctor' ? 'Doctor Name' : 'Staff ID'}
            </label>
            <input required value={userId} onChange={e => setUserId(e.target.value)}
              placeholder={`Enter your ${role === 'patient' ? 'token number' : 'ID'}`}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500 transition" />
          </div>

          <div>
            <label className="text-slate-400 text-xs mb-1.5 block">Password</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500 transition" />
          </div>

          {error && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">{error}</div>}

          <button type="submit" disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-semibold rounded-xl transition shadow-lg shadow-blue-500/20 mt-4 h-12 flex items-center justify-center">
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
