import React, { useEffect, useState } from "react";

export default function VoteResults() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/results`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch results");

        const data = await res.json();
        setResults(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  if (loading) return <p>Loading results...</p>;

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">Vote Results</h2>
      {results.length === 0 ? (
        <p>No results yet.</p>
      ) : (
        <ul className="space-y-2">
          {results.map((r, idx) => (
            <li
              key={idx}
              className="p-3 border rounded flex justify-between items-center"
            >
              <span>{r.candidate}</span>
              <span className="font-bold">{r.votes} votes</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
