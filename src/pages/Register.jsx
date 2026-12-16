import { useState } from 'react';
import { authAPI } from '../services/api';

export default function Register({ onRegisterSuccess, onSwitchToLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await authAPI.register(name, email, password);
      if (data.token) {
        onRegisterSuccess(data);
      } else {
        setError(data.message || 'Register failed');
      }
    } catch (err) {
      setError(err.message || 'Register failed. Please try again.');
    }
  };

  return (
    <div className="bg-[#1A1A1A] rounded-2xl p-6 w-full max-w-sm">
      <h3 className="text-xl font-bold mb-4">Create Account</h3>
      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
      <form onSubmit={handleRegister} className="space-y-3">
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" required className="w-full bg-gray-800 rounded-full px-5 py-3 text-sm outline-none" />
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" type="email" required className="w-full bg-gray-800 rounded-full px-5 py-3 text-sm outline-none" />
        <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" type="password" required className="w-full bg-gray-800 rounded-full px-5 py-3 text-sm outline-none" />
        <button className="w-full bg-green-500 text-black font-bold py-3 rounded-full text-sm">Register</button>
      </form>
      <p className="text-center text-sm text-gray-400 mt-4">Already have account? <button onClick={onSwitchToLogin} className="text-green-400 font-bold">Login</button></p>
    </div>
  );
}