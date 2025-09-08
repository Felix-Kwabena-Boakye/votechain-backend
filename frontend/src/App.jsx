import React, { useState } from 'react';
import AddStudent from './AddStudent';
import AddCandidate from './AddCandidate';
import VoteResults from './VoteResults';
import Login from './Login';

/* ============================
   DASHBOARD WITH TABS
   ============================ */
function Dashboard({ onLogout }) {
  const [tab, setTab] = useState('home');

  return (
    <div className="min-h-screen bg-gray-100 p-6 font-sans">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <button
          onClick={() => {
            localStorage.removeItem('token');
            onLogout();
          }}
          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setTab('students')}
          className={`px-4 py-2 rounded-md ${
            tab === 'students' ? 'bg-blue-600 text-white' : 'bg-gray-200'
          }`}
        >
          Add Student
        </button>
        <button
          onClick={() => setTab('candidates')}
          className={`px-4 py-2 rounded-md ${
            tab === 'candidates' ? 'bg-blue-600 text-white' : 'bg-gray-200'
          }`}
        >
          Add Candidate
        </button>
        <button
          onClick={() => setTab('results')}
          className={`px-4 py-2 rounded-md ${
            tab === 'results' ? 'bg-blue-600 text-white' : 'bg-gray-200'
          }`}
        >
          Vote Results
        </button>
      </div>

      {/* Content */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        {tab === 'home' && <p>Welcome, Admin! Select a tab to get started.</p>}
        {tab === 'students' && <AddStudent />}
        {tab === 'candidates' && <AddCandidate />}
        {tab === 'results' && <VoteResults />}
      </div>
    </div>
  );
}

/* ============================
   MAIN APP
   ============================ */
export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  if (!token) {
    return (
      <Login
        onAuthed={(t) => {
          localStorage.setItem('token', t);
          setToken(t);
        }}
      />
    );
  }

  return <Dashboard onLogout={() => setToken(null)} />;
}
