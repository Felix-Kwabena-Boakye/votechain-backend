import React, { useState } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function Login({ onAuthed }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mustChange, setMustChange] = useState(false);
  const [newPass, setNewPass] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await axios.post(`${API}/admin/login`, { username, password });
      if (data.mustChangePassword) {
        setMustChange(true);
        localStorage.setItem('token', data.token);
      } else {
        onAuthed(data.token);
      }
    } catch (e) {
      setError(e.response?.data?.error || 'Login error');
    }
  };

  const changePass = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/admin/change-password`, { oldPassword: password, newPassword: newPass }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onAuthed(token);
    } catch (e) {
      setError(e.response?.data?.error || 'Change password error');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-200 to-blue-400">
      <div className="bg-blue-900 p-8 rounded-xl shadow-lg w-96">
        <h2 className="text-center text-2xl font-semibold text-white mb-6">
          ADMIN LOGIN
        </h2>

        {!mustChange ? (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full p-3 rounded-md bg-blue-800 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full p-3 rounded-md bg-blue-800 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition"
            >
              Login
            </button>
            {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          </form>
        ) : (
          <form onSubmit={changePass} className="space-y-4">
            <p className="text-white">You must change the default password.</p>
            <input
              type="password"
              placeholder="New password (min 8)"
              value={newPass}
              onChange={e => setNewPass(e.target.value)}
              className="w-full p-3 rounded-md bg-blue-800 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-md transition"
            >
              Change & Continue
            </button>
            {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          </form>
        )}
      </div>
    </div>
  );
}

export default Login;
