import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";

// Admin side
import AdminDashboard from "./admin/AdminDashboard";
import Login from "./Login";

// Student side
import StudentLogin from "./student/StudentLogin";
import StudentDashboard from "./student/StudentDashboard";

/* ============================
   HOME / LANDING PAGE
   ============================ */
function Home() {
  return (
    <div className="h-screen flex flex-col items-center justify-center bg-gray-100">
      <h1 className="text-3xl font-bold mb-6">Welcome to VoteChain</h1>
      <p className="mb-6 text-gray-700">Choose your portal to continue</p>
      <div className="flex gap-6">
        <Link
          to="/admin"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
        >
          Admin Portal
        </Link>
        <Link
          to="/student"
          className="px-6 py-3 bg-green-600 text-white rounded-lg shadow hover:bg-green-700"
        >
          Student Portal
        </Link>
      </div>
    </div>
  );
}

/* ============================
   ADMIN WRAPPER
   ============================ */
function AdminWrapper() {
  const [token, setToken] = useState(localStorage.getItem("token"));

  if (!token) {
    return (
      <Login
        onAuthed={(t) => {
          localStorage.setItem("token", t);
          setToken(t);
        }}
      />
    );
  }

  return <AdminDashboard onLogout={() => setToken(null)} />;
}

/* ============================
   STUDENT WRAPPER
   ============================ */
function StudentWrapper() {
  const [student, setStudent] = useState(null);

  if (!student) {
    return <StudentLogin onLogin={setStudent} />;
  }

  return <StudentDashboard student={student} />;
}

/* ============================
   MAIN APP
   ============================ */
export default function App() {
  return (
    <Router>
      <Routes>
        {/* Landing page */}
        <Route path="/" element={<Home />} />

        {/* Admin routes */}
        <Route path="/admin/*" element={<AdminWrapper />} />

        {/* Student routes */}
        <Route path="/student/*" element={<StudentWrapper />} />

        {/* Fallback for unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
