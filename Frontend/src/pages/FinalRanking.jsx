
import { useEffect, useState } from "react";
import {
  Trophy,
  Medal,
  Download
} from "lucide-react";

import { PageHeader } from "../components/Common";
import API from "../services/api";
import "./FinalRanking.css";

function FinalRanking() {

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch final ranking from backend
  const fetchRanking = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/results/ranking");

      setResults(response.data);

    } catch (err) {
      console.error("Error fetching ranking:", err);
      setError("Unable to load final ranking.");

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRanking();
  }, []);

  // First rank student
  const winner = results.length > 0 ? results[0] : null;

  // Remaining students
  const otherStudents = results.slice(1);

  // Print only certificate
  const printCertificate = () => {
    window.print();
  };

  return (
    <>
      <PageHeader
        title="Final Ranking"
        description="Best Outgoing MCA Student selection based on all four semesters."
      />

      {loading && (
        <p>Loading final ranking...</p>
      )}

      {error && (
        <p className="error">{error}</p>
      )}

      {!loading && !error && results.length === 0 && (
        <p>No ranking data available.</p>
      )}

      {!loading && !error && winner && (
        <>
          {/* FIRST RANK CERTIFICATE */}

          <div className="certificate-wrapper">

            <div className="certificate">

              <div className="certificate-inner">

                {/* College Header */}

                <div className="certificate-header">

                  <div className="college-logo">
                    MES
                  </div>

                  <div>
                    <h2>MES IMCC (AUTONOMOUS)</h2>
                    <p>PUNE, MAHARASHTRA</p>
                  </div>

                </div>

                <div className="certificate-divider"></div>

                {/* Certificate Title */}

                <p className="certificate-label">
                  CERTIFICATE
                </p>

                <h1 className="certificate-title">
                  OF EXCELLENCE
                </h1>

                <p className="certificate-subtitle">
                  BEST OUTGOING MCA STUDENT AWARD
                </p>

                <div className="certificate-award">
                  <Trophy size={55} />
                </div>

                {/* Student Details */}

                <p className="certificate-text">
                  This certificate is proudly presented to
                </p>

                <h1 className="winner-name">
                  {winner.studentName}
                </h1>

                <p className="certificate-roll">
                  Roll Number: <strong>{winner.rollNumber}</strong>
                </p>

                <p className="certificate-description">
                  In recognition of outstanding academic performance,
                  achievements, leadership and excellence throughout
                  the Master of Computer Applications programme.
                </p>

                {/* Percentage and Rank */}

                <div className="certificate-score">
                  {winner.finalPercentage}%
                </div>

                <div className="certificate-rank">
                  <Trophy size={17} />
                  FIRST RANK
                </div>

                <p className="certificate-course">
                  MASTER OF COMPUTER APPLICATIONS
                </p>

                <p className="certificate-year">
                  Academic Year: 2026–27
                </p>

                {/* Signatures */}

                <div className="certificate-signatures">

                  <div>
                    <div className="signature-line"></div>
                    <p>Principal</p>
                  </div>

                  <div>
                    <div className="signature-line"></div>
                    <p>Project Coordinator</p>
                  </div>

                </div>

                <div className="certificate-footer">
                  BEST OUTGOING MCA STUDENT PORTAL
                </div>

              </div>

            </div>

            <button
              className="primary-button no-print"
              onClick={printCertificate}
            >
              <Download size={18} />
              Print Certificate
            </button>

          </div>

          {/* OTHER STUDENTS RANKING */}

          <div className="panel ranking-panel">

            <h2>
              <Medal size={25} />
              Other Student Rankings
            </h2>

            <div className="table-responsive">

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

                  {otherStudents.map((student, index) => (

                    <tr key={student.studentId}>

                      <td>
                        <strong>{index + 2}</strong>
                      </td>

                      <td>{student.rollNumber}</td>

                      <td>{student.studentName}</td>

                      <td>{student.semester1}%</td>

                      <td>{student.semester2}%</td>

                      <td>{student.semester3}%</td>

                      <td>{student.semester4}%</td>

                      <td>
                        <strong>
                          {student.finalPercentage}%
                        </strong>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            {otherStudents.length === 0 && (
              <p>No other students available.</p>
            )}

          </div>

        </>
      )}

    </>
  );
}

export default FinalRanking;
