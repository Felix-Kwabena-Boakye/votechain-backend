import React, { useEffect, useState } from "react";

export default function VoteResults() {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Missing admin token");

        const res = await fetch("http://localhost:5000/api/admin/votes-results", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(errorText || "Failed to fetch results");
        }

        const data = await res.json();
        console.log("Fetched results:", data);
        setResults(data.results || {});
      } catch (err) {
        console.error("Error fetching results:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  if (loading) return <p>Loading results...</p>;
  if (error) return <p className="text-red-600">❌ {error}</p>;

  const hasResults = Object.keys(results).length > 0;

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">Vote Results</h2>
      {!hasResults ? (
        <p>No results yet.</p>
      ) : (
        Object.entries(results).map(([position, candidates]) => (
          <div key={position} className="mb-6">
            <h3 className="text-md font-semibold mb-2">{position}</h3>
            <ul className="space-y-2">
              {candidates.map((c) => (
                <li
                  key={c.id}
                  className="p-3 border rounded flex justify-between items-center"
                >
                  <span>{c.name}</span>
                  <span className="font-bold">{c.votes} votes</span>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}
