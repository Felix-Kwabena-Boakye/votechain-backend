import React, { useState } from "react";
import AddStudent from "./AddStudent";
import AddCandidate from "./AddCandidate";
import VoteResults from "./VoteResults";

export default function AdminDashboard({ onLogout = () => {} }) {
  const [tab, setTab] = useState("results"); // default to results tab

  return (
    <div className="min-h-screen bg-gray-100 p-6 font-sans">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <button
          onClick={() => {
            localStorage.removeItem("token");
            onLogout();
          }}
          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6">
        {["students", "candidates", "results"].map((key) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-md ${
              tab === key ? "bg-blue-600 text-white" : "bg-gray-200"
            }`}
          >
            {key === "students"
              ? "Add Student"
              : key === "candidates"
              ? "Add Candidate"
              : "Vote Results"}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        {tab === "students" ? (
          <AddStudent />
        ) : tab === "candidates" ? (
          <AddCandidate />
        ) : tab === "results" ? (
          <VoteResults />
        ) : (
          <p>Welcome, Admin! Select a tab to get started.</p>
        )}
      </div>
    </div>
  );
}
