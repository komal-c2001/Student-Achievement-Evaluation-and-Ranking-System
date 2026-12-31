
import { useState, useEffect } from "react";
import { PageHeader } from "../components/Common";

function Settings() {

  const defaultWeights = [
    { name: "Academic Performance", value: 30 },
    { name: "Technical Achievements", value: 20 },
    { name: "Sports", value: 10 },
    { name: "Cultural Activities", value: 10 },
    { name: "Leadership", value: 10 },
    { name: "Placement & Internship", value: 10 },
    { name: "Social Activities & Discipline", value: 10 }
  ];

  const [academicYear, setAcademicYear] = useState(
    () => localStorage.getItem("academicYear") || "2026-27"
  );

  const [weights, setWeights] = useState(() => {
    const saved = localStorage.getItem("evaluationWeights");
    return saved ? JSON.parse(saved) : defaultWeights;
  });

  const [message, setMessage] = useState("");

  const totalWeight = weights.reduce(
    (sum, item) => sum + Number(item.value || 0),
    0
  );

  function updateWeight(index, value) {
    const updated = [...weights];

    updated[index] = {
      ...updated[index],
      value: value
    };

    setWeights(updated);
    setMessage("");
  }

  function saveSettings() {

    if (totalWeight !== 100) {
      setMessage("Total weightage must equal 100%.");
      return;
    }

    if (!academicYear.trim()) {
      setMessage("Please enter an academic year.");
      return;
    }

    localStorage.setItem("academicYear", academicYear);
    localStorage.setItem(
      "evaluationWeights",
      JSON.stringify(weights)
    );

    setMessage("Settings saved successfully.");
  }

  function resetSettings() {
    setAcademicYear("2026-27");
    setWeights(defaultWeights);
    localStorage.removeItem("academicYear");
    localStorage.removeItem("evaluationWeights");
    setMessage("Settings reset successfully.");
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Configure academic year and student evaluation criteria."
      />

      {/* Academic Configuration */}
      <div className="panel settings-panel">

        <h3>Academic Configuration</h3>

        <label>Academic Year</label>

        <input
          type="text"
          value={academicYear}
          placeholder="2026-27"
          onChange={(e) => {
            setAcademicYear(e.target.value);
            setMessage("");
          }}
        />

        <p>Course: Master of Computer Applications</p>

        <p>Duration: 2 Years</p>

        <p>Total Semesters: 4</p>

      </div>

      {/* Evaluation Weightage */}
      <div className="panel settings-panel">

        <h3>Evaluation Weightage</h3>

        <p>
          Set the percentage contribution of each evaluation category.
        </p>

        {weights.map((item, index) => (

          <div className="weight-row" key={item.name}>

            <label>{item.name}</label>

            <input
              type="number"
              min="0"
              max="100"
              value={item.value}
              onChange={(e) =>
                updateWeight(index, e.target.value)
              }
            />

            <span>%</span>

          </div>

        ))}

        <h3>
          Total Weightage: {totalWeight}%
        </h3>

        {totalWeight === 100 ? (
          <p className="success">
            Weightage is valid.
          </p>
        ) : (
          <p className="error">
            Weightage must equal 100%.
          </p>
        )}

        {message && (
          <p className={
            message.includes("successfully")
              ? "success"
              : "error"
          }>
            {message}
          </p>
        )}

        <button
          className="primary-button"
          disabled={
            totalWeight !== 100 || !academicYear.trim()
          }
          onClick={saveSettings}
        >
          Save Settings
        </button>

        <button
          className="secondary-button"
          onClick={resetSettings}
          style={{ marginLeft: "10px" }}
        >
          Reset Settings
        </button>

      </div>
    </>
  );
}

export default Settings;
