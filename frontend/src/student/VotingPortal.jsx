import React, { useEffect, useState } from "react";

const positionsOrder = [
  "President",
  "Vice President",
  "Secretary",
  "Organizer",
  "Women Commissioner",
  "Financial Officer",
  "Public Relations Officer",
  "Project Officer",
];

export default function VotingPortal({ student }) {
  const [candidates, setCandidates] = useState([]);
  const [currentPositionIndex, setCurrentPositionIndex] = useState(0);
  const [selectedVotes, setSelectedVotes] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorLog, setErrorLog] = useState([]);
  const [fetchError, setFetchError] = useState("");

  const currentPosition = positionsOrder[currentPositionIndex];

  // Fetch candidates from backend
  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/candidates");
        if (!res.ok) throw new Error("Failed to load candidates");
        const data = await res.json();
        setCandidates(data);
      } catch (err) {
        console.error("Candidate fetch error:", err);
        setFetchError("Unable to load candidates. Please try again later.");
      }
    };
    fetchCandidates();
  }, []);

  // Select candidate for current position
  const handleSelect = (candidate) => {
    setSelectedVotes((prev) => ({
      ...prev,
      [currentPosition]: candidate,
    }));
  };

  // Move to next position
  const handleNext = () => {
    if (currentPositionIndex < positionsOrder.length - 1) {
      setCurrentPositionIndex((prev) => prev + 1);
    }
  };

  // Submit all selected votes
  const handleSubmitVotes = async () => {
    if (submitted || loading) return;
    setLoading(true);
    setErrorLog([]);

    try {
      const votesPayload = Object.entries(selectedVotes).map(([position, candidate]) => ({
        candidateId: candidate.id,
        indexNumber: student.indexNumber,
        position,
      }));

      const errors = [];

      for (const vote of votesPayload) {
        const res = await fetch("http://localhost:5000/api/vote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(vote),
        });

        if (!res.ok) {
          const errorText = await res.text();
          try {
            const parsed = JSON.parse(errorText);
            errors.push(`${vote.position}: ${parsed.error || errorText}`);
          } catch {
            errors.push(`${vote.position}: ${errorText}`);
          }
        }
      }

      if (errors.length > 0) {
        setErrorLog(errors);
      } else {
        setSubmitted(true);
      }
    } catch (err) {
      setErrorLog(["Unexpected error: " + err.message]);
    } finally {
      setLoading(false);
    }
  };

  // Filter candidates by current position
  const candidatesForCurrentPosition = candidates.filter(
    (c) => c.position.trim().toLowerCase() === currentPosition.toLowerCase()
  );

  // Final thank-you screen
  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-white shadow rounded-lg text-center">
        <h2 className="text-2xl font-bold text-green-600 mb-4">Thank You!</h2>
        <p className="text-gray-700">Your votes have been submitted successfully.</p>
        <button
          onClick={() => {
            setSubmitted(false);
            setSelectedVotes({});
            setCurrentPositionIndex(0);
            setErrorLog([]);
          }}
          className="mt-6 px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
        >
          Reset & Vote Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-2 text-center">
        Welcome, {student?.name}
      </h2>
      <p className="text-gray-600 mb-6 text-center">ID: {student?.indexNumber}</p>

      <h3 className="text-lg font-semibold mb-4 text-center">
        Vote for {currentPosition}
      </h3>

      {fetchError && (
        <p className="text-red-600 text-center mb-4 font-medium">❌ {fetchError}</p>
      )}

      <div className="space-y-3">
        {candidatesForCurrentPosition.length === 0 ? (
          <p className="text-gray-500 text-center">No candidates available.</p>
        ) : (
          candidatesForCurrentPosition.map((candidate) => (
            <div
              key={candidate.id}
              onClick={() => handleSelect(candidate)}
              className={`p-4 border rounded-lg cursor-pointer flex justify-between items-center ${
                selectedVotes[currentPosition]?.id === candidate.id
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-300"
              }`}
            >
              <div>
                <p className="font-medium">{candidate.name}</p>
                <p className="text-sm text-gray-500">{candidate.position}</p>
              </div>
              {selectedVotes[currentPosition]?.id === candidate.id && (
                <span className="text-blue-600 font-bold">✔</span>
              )}
            </div>
          ))
        )}
      </div>

      {/* Summary before final submit */}
      {currentPositionIndex === positionsOrder.length - 1 && (
        <div className="mt-6 bg-gray-100 p-4 rounded">
          <h4 className="font-semibold mb-2">Your Selections:</h4>
          <ul className="list-disc pl-5 text-sm text-gray-700">
            {positionsOrder.map((pos) => (
              <li key={pos}>
                {pos}: {selectedVotes[pos]?.name || "No selection"}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Error log */}
      {errorLog.length > 0 && (
        <div className="mt-4 bg-red-100 p-4 rounded text-red-700">
          <h4 className="font-semibold mb-2">Submission Errors:</h4>
          <ul className="list-disc pl-5 text-sm">
            {errorLog.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 flex flex-col sm:flex-row justify-between gap-4">
        {currentPositionIndex < positionsOrder.length - 1 ? (
          <button
            onClick={handleNext}
            disabled={!selectedVotes[currentPosition]}
            className={`w-full sm:w-auto px-6 py-2 rounded-lg font-semibold text-white ${
              selectedVotes[currentPosition]
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSubmitVotes}
            disabled={loading || !selectedVotes[currentPosition]}
            className={`w-full sm:w-auto px-6 py-2 rounded-lg font-semibold text-white ${
              loading
                ? "bg-gray-400 cursor-wait"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {loading ? "Submitting..." : "Submit All Votes"}
          </button>
        )}
      </div>
    </div>
  );
}
