
import { useEffect, useState } from "react";
import { PageHeader, DataTable } from "../components/Common";
import API from "../services/api";
import { useLocation } from "react-router-dom";


function SemesterResults() {
  const location = useLocation();

  const selectedSemester =
    location.state?.semester || "SEMESTER_1";
  const [semester, setSemester] = useState("SEMESTER_1");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch semester results from backend
  const fetchResults = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        `/results/semester/${semester}`
      );

      setResults(response.data);

    } catch (err) {
      console.error("Error fetching semester results:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load semester results."
      );

      setResults([]);

    } finally {
      setLoading(false);
    }
  };

  // Fetch results whenever semester changes
  useEffect(() => {
    fetchResults();
  }, [semester]);

  // Convert backend response into DataTable rows
  const tableData = results.map((student, index) => [
    index + 1,
    student.rollNumber,
    student.studentName,
    student.obtainedMarks,
    student.totalMarks,
    `${student.percentage}%`
  ]);

  return (
    <>
      <PageHeader
        title="Semester Results"
        description="View semester-wise student performance."
      />

      <div className="filter-section">

        <label>Select Semester</label>

        <select
          value={semester}
          onChange={(e) => setSemester(e.target.value)}
        >
          <option value="SEMESTER_1">Semester 1</option>
          <option value="SEMESTER_2">Semester 2</option>
          <option value="SEMESTER_3">Semester 3</option>
          <option value="SEMESTER_4">Semester 4</option>
        </select>

      </div>

      {loading && (
        <p>Loading semester results...</p>
      )}

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {!loading && !error && (
        <DataTable
          columns={[
            "Rank",
            "Roll Number",
            "Student Name",
            "Obtained Marks",
            "Maximum Marks",
            "Percentage"
          ]}
          data={tableData}
        />
      )}

      {!loading && !error && results.length === 0 && (
        <p>No semester results available.</p>
      )}

    </>
  );
}

export default SemesterResults;
