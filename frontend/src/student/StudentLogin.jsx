import React, { useState } from "react";
import { FaUser, FaIdBadge, FaPhone } from "react-icons/fa";

export default function StudentLogin({ onLogin }) {
  const [form, setForm] = useState({ name: "", indexNumber: "", phone: "" });

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { name, indexNumber, phone } = form;
    if (!name || !indexNumber || !phone) {
      alert("Please fill in all fields.");
      return;
    }

    // You can optionally send this to backend here
    onLogin(form);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-700 to-indigo-900 px-4">
      <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl shadow-lg w-full max-w-md text-white">
        <h2 className="text-3xl font-bold text-center mb-8">Student Login</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <InputField
            icon={<FaUser />}
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange("name")}
          />

          <InputField
            icon={<FaIdBadge />}
            placeholder="Student ID"
            value={form.indexNumber}
            onChange={handleChange("indexNumber")}
          />

          <InputField
            icon={<FaPhone />}
            placeholder="Phone Number"
            value={form.phone}
            onChange={handleChange("phone")}
            type="tel"
          />

          <button
            type="submit"
            className="w-full bg-white text-indigo-900 font-semibold py-2 rounded-lg hover:bg-gray-200 transition"
          >
            Proceed to Vote
          </button>
        </form>
      </div>
    </div>
  );
}

// Reusable input field component
function InputField({ icon, placeholder, value, onChange, type = "text" }) {
  return (
    <div className="flex items-center bg-white/20 rounded-lg px-4 py-2">
      <span className="text-white mr-3">{icon}</span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="bg-transparent outline-none flex-1 text-white placeholder-gray-300"
        required
      />
    </div>
  );
}
