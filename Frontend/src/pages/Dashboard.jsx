
import { useEffect, useState } from "react";

import {
  Users,
  GraduationCap,
  Trophy,
  CalendarDays,
  RefreshCw,
  TrendingUp
} from "lucide-react";

import { PageHeader } from "../components/Common";
import API from "../services/api";

function Dashboard() {

  // Dashboard data
  const [dashboard, setDashboard] = useState({
    totalStudents: 0,
    totalFaculty: 0,
    totalAchievements: 0,
    totalSemesters: 4,
    semesterProgress: [],
    topStudents: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard data from Spring Boot
  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/dashboard/summary");

      setDashboard({
        totalStudents: response.data.totalStudents ?? 0,
        totalFaculty: response.data.totalFaculty ?? 0,
        totalAchievements: response.data.totalAchievements ?? 0,
        totalSemesters: response.data.totalSemesters ?? 4,
        semesterProgress: response.data.semesterProgress ?? [],
        topStudents: response.data.topStudents ?? []
      });

    } catch (err) {
      console.error("Dashboard API Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data. Please check backend connection."
      );

    } finally {
      setLoading(false);
    }
  }

  // Statistics cards
  const statistics = [
    {
      title: "Total Students",
      value: dashboard.totalStudents,
      icon: Users
    },
    {
      title: "Faculty Members",
      value: dashboard.totalFaculty,
      icon: GraduationCap
    },
    {
      title: "Achievements",
      value: dashboard.totalAchievements,
      icon: Trophy
    },
    {
      title: "Total Semesters",
      value: dashboard.totalSemesters,
      icon: CalendarDays
    }
  ];

  return (
    <>
      {/* Page Header */}

      <PageHeader
        title="Dashboard Overview"
        description="Welcome to Best Outgoing MCA Student Portal."
      />

      {/* Refresh Button */}

      <div style={{
        display: "flex",
        justifyContent: "flex-end",
        marginBottom: "20px"
      }}>
        <button
          onClick={fetchDashboard}
          disabled={loading}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 16px",
            border: "none",
            borderRadius: "8px",
            background: "#0D9488",
            color: "white",
            cursor: "pointer"
          }}
        >
          <RefreshCw size={16} />
          {loading ? "Loading..." : "Refresh Dashboard"}
        </button>
      </div>

      {/* Loading */}

      {loading && (
        <div className="panel">
          <p>Loading dashboard information...</p>
        </div>
      )}

      {/* Error */}

      {!loading && error && (
        <div className="panel">
          <p style={{ color: "red" }}>{error}</p>

          <button onClick={fetchDashboard}>
            Try Again
          </button>
        </div>
      )}

      {/* Dashboard Content */}

      {!loading && !error && (
        <>

          {/* Statistics Cards */}

          <div className="stats-grid">

            {statistics.map((item) => {

              const Icon = item.icon;

              return (
                <div
                  className="stat-card"
                  key={item.title}
                >
                  <Icon size={28} />

                  <h2>{item.value}</h2>

                  <p>{item.title}</p>

                </div>
              );

            })}

          </div>

          {/* Content Grid */}

          <div className="content-grid">

            {/* Semester Progress */}

            <section className="panel">

              <h3>
                <TrendingUp
                  size={20}
                  style={{
                    marginRight: "8px",
                    verticalAlign: "middle"
                  }}
                />

                Semester Progress
              </h3>

              {dashboard.semesterProgress.length > 0 ? (

                dashboard.semesterProgress.map((item) => (

                  <div
                    className="progress-item"
                    key={item.semester}
                  >

                    <div className="progress-label">

                      <span>
                        Semester {item.semester}
                      </span>

                      <span>{item.progress}%</span>

                    </div>

                    <div className="progress-bar">

                      <div
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, item.progress)
                          )}%`,
                          transition: "width 0.5s ease"
                        }}
                      />

                    </div>

                  </div>

                ))

              ) : (

                <p>No semester progress available.</p>

              )}

            </section>

            {/* Top Students */}

            <section className="panel">

              <h3>
                <Trophy
                  size={20}
                  style={{
                    marginRight: "8px",
                    verticalAlign: "middle"
                  }}
                />

                Top Students
              </h3>

              <div style={{ overflowX: "auto" }}>

                <table>

                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Student</th>
                      <th>Score</th>
                    </tr>
                  </thead>

                  <tbody>

                    {dashboard.topStudents.length > 0 ? (

                      dashboard.topStudents.map((student) => (

                        <tr key={student.rank}>

                          <td>
                            {student.rank === 1
                              ? "🥇 1"
                              : student.rank === 2
                              ? "🥈 2"
                              : student.rank === 3
                              ? "🥉 3"
                              : student.rank}
                          </td>

                          <td>{student.name}</td>

                          <td>
                            {Number(student.score).toFixed(2)}%
                          </td>

                        </tr>

                      ))

                    ) : (

                      <tr>
                        <td colSpan="3">
                          No student ranking available.
                        </td>
                      </tr>

                    )}

                  </tbody>

                </table>

              </div>

            </section>

          </div>

        </>
      )}

    </>
  );
}

export default Dashboard;
