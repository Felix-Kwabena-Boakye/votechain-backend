import React, { useState } from "react";

export default function AddStudent() {
  const [form, setForm] = useState({ indexNumber: "", name: "", phone: "" });
  const [message, setMessage] = useState("");

  const API_URL = "http://localhost:5000";

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await fetch(`${API_URL}/api/students`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Failed to add student");
      }

      setMessage("✅ Student added successfully!");
      setForm({ indexNumber: "", name: "", phone: "" });
    } catch (err) {
      setMessage("❌ " + err.message);
    }
  };

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">Add Student</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="indexNumber"
          placeholder="Index Number"
          value={form.indexNumber}
          onChange={handleChange}
          className="w-full p-2 border rounded"
          required
        />
        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={form.name}
          onChange={handleChange}
          className="w-full p-2 border rounded"
          required
        />
        <input
          type="text"
          name="phone"
          placeholder="Phone (optional)"
          value={form.phone}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Add Student
        </button>
      </form>
      {message && <p className="mt-3">{message}</p>}
    </div>
  );
}
