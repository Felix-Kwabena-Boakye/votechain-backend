// src/student/StudentDashboard.jsx
import React from "react";
import VotingPortal from "./VotingPortal";

export default function StudentDashboard({ student }) {
  if (!student) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-900 text-white">
        <p>No student data found. Please log in again.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-indigo-700 text-white p-4 shadow-md flex justify-between items-center">
        <h1 className="text-xl font-bold">Student Dashboard</h1>
        <div>
          <span className="mr-4">
            {student.name} (ID: {student.studentId})
          </span>
          <button
            onClick={() => {
              localStorage.removeItem("student");
              window.location.href = "/student"; // force logout
            }}
            className="bg-red-500 px-3 py-1 rounded hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Voting Portal */}
      <main className="flex-grow p-6">
        <VotingPortal student={student} />
      </main>
    </div>
  );
}
