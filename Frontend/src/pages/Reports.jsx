
import { useState } from "react";
import { FileText, Download, Eye } from "lucide-react";
import { PageHeader } from "../components/Common";
import API from "../services/api";

function Reports() {

  const [semester, setSemester] = useState("SEMESTER_1");
  const [reportData, setReportData] = useState([]);
  const [reportTitle, setReportTitle] = useState("");
  const [reportType, setReportType] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const reports = [
    {
      title: "Semester-wise Performance Report",
      description: "View semester-wise student marks and percentages.",
      type: "semester"
    },
    {
      title: "Final Ranking Report",
      description: "View overall student ranking across all four semesters.",
      type: "ranking"
    }
  ];

  const viewReport = async (report) => {
    try {
      setLoading(true);
      setError("");
      setReportData([]);
      setReportTitle(report.title);
      setReportType(report.type);

      const response =
        report.type === "semester"
          ? await API.get(`/results/semester/${semester}`)
          : await API.get("/results/ranking");

      setReportData(response.data);

    } catch (err) {
      console.error(err);
      setError("Unable to generate report.");

    } finally {
      setLoading(false);
    }
  };

  const printReport = () => {
    window.print();
  };

  return (
    <>
      <PageHeader
        title="Reports"
        description="View and print student performance reports."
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

      <div className="report-grid">
        {reports.map((report) => (
          <div className="report-card" key={report.type}>
            <FileText size={30} />

            <h3>{report.title}</h3>

            <p>{report.description}</p>

            <button
              className="secondary-button"
              onClick={() => viewReport(report)}
              disabled={loading}
            >
              <Eye size={17} />
              View Report
            </button>
          </div>
        ))}
      </div>

      {loading && <p>Generating report...</p>}

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {!loading && reportTitle && !error && (
        <div className="panel report-output">

          <div className="report-heading">
            <h2>{reportTitle}</h2>

            <button
              className="secondary-button"
              onClick={printReport}
            >
              <Download size={17} />
              Print Report
            </button>
          </div>

          {reportType === "semester" ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Roll Number</th>
                  <th>Student Name</th>
                  <th>Obtained Marks</th>
                  <th>Total Marks</th>
                  <th>Percentage</th>
                </tr>
              </thead>

              <tbody>
                {reportData.map((student, index) => (
                  <tr key={student.studentId}>
                    <td>{index + 1}</td>
                    <td>{student.rollNumber}</td>
                    <td>{student.studentName}</td>
                    <td>{student.obtainedMarks}</td>
                    <td>{student.totalMarks}</td>
                    <td>{student.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Roll Number</th>
                  <th>Student Name</th>
                  <th>Semester 1</th>
                  <th>Semester 2</th>
                  <th>Semester 3</th>
                  <th>Semester 4</th>
                  <th>Final Percentage</th>
                </tr>
              </thead>

              <tbody>
                {reportData.map((student, index) => (
                  <tr key={student.studentId}>
                    <td>{index + 1}</td>
                    <td>{student.rollNumber}</td>
                    <td>{student.studentName}</td>
                    <td>{student.semester1}%</td>
                    <td>{student.semester2}%</td>
                    <td>{student.semester3}%</td>
                    <td>{student.semester4}%</td>
                    <td>{student.finalPercentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportData.length === 0 && (
            <p>No report data available.</p>
          )}

        </div>
      )}
    </>
  );
}

export default Reports;
