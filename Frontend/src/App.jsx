
import { Routes, Route, Navigate } from "react-router-dom";

// Authentication Pages
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";

// Dashboard Pages
import Dashboard from "./pages/Dashboard";
import FacultyDashboard from "./pages/FacultyDashboard";

// Layout
import Layout from "./components/Layout";

// Admin and Faculty Pages
import Students from "./pages/Students";
import Faculty from "./pages/Faculty";
import Achievements from "./pages/Achievements";
import TeacherAssignment from "./pages/TeacherAssignment";
import MarksEntry from "./pages/MarksEntry";
import Semesters from "./pages/Semesters";
import SemesterResults from "./pages/SemesterResults";
import FinalRanking from "./pages/FinalRanking";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

function App() {
  return (
    <Routes>

      {/* Public Routes */}
      <Route path="/" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected Application Layout */}
      <Route element={<Layout />}>

        {/* Admin Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Faculty Dashboard */}
        <Route
          path="/faculty-dashboard"
          element={<FacultyDashboard />}
        />

        {/* Student Management */}
        <Route path="/students" element={<Students />} />

        {/* Faculty Management */}
        <Route path="/faculty" element={<Faculty />} />

        {/* Achievement Management */}
        <Route path="/achievements" element={<Achievements />} />

        {/* Teacher Assignment */}
        <Route
          path="/teacher-assignment"
          element={<TeacherAssignment />}
        />

        {/* Marks Entry */}
        <Route path="/marks-entry" element={<MarksEntry />} />

        {/* Semester Management */}
        <Route path="/semesters" element={<Semesters />} />

        {/* Semester Results */}
        <Route
          path="/semester-results"
          element={<SemesterResults />}
        />

        {/* Final Ranking */}
        <Route path="/final-ranking" element={<FinalRanking />} />

        {/* Reports */}
        <Route path="/reports" element={<Reports />} />

        {/* Settings */}
        <Route path="/settings" element={<Settings />} />

      </Route>

      {/* Invalid URL Redirect */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default App;
