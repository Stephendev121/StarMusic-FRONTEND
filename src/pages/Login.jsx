import { useState } from 'react';
import { authAPI } from '../services/api';

export default function Login({ onLoginSuccess, onSwitchToRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await authAPI.login(email, password);
      if (data?.token && data?.user) {
        // Pass full object - App.jsx will save token + user
        onLoginSuccess(data);
      } else {
        setError(data?.message || 'Invalid login response');
      }
    } catch (error) {
      console.error('Login failed:', error.message);
      setError('Login failed. Please try again.');
    }
  };

  return (
    <div className="bg-[#1A1A1A] rounded-2xl p-6 w-full max-w-sm">
      <h3 className="text-xl font-bold mb-4">Login to StarMusic</h3>
      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
      <form onSubmit={handleLogin} className="space-y-3">
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" type="email" required className="w-full bg-gray-800 rounded-full px-5 py-3 text-sm outline-none" />
        <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" type="password" required className="w-full bg-gray-800 rounded-full px-5 py-3 text-sm outline-none" />
        <button className="w-full bg-green-500 text-black font-bold py-3 rounded-full text-sm">Login</button>
      </form>
      <p className="text-center text-sm text-gray-400 mt-4">New user? <button onClick={onSwitchToRegister} className="text-green-400 font-bold">Register</button></p>
      <p className="text-center text-xs text-gray-500 mt-3">Demo Admin: admin@music.com / admin123</p>
    </div>
  );
}