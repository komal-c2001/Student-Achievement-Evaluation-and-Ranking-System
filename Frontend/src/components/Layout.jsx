import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const titles = {
  "/dashboard": "Dashboard",
  "/students": "Student Management",
  "/faculty": "Faculty Management",
  "/achievements": "Achievement Management",
  "/teacher-assignment": "Teacher Assignment",
  "/marks-entry": "Marks Entry",
  "/semesters": "Semester Management",
  "/semester-results": "Semester Results",
  "/final-ranking": "Final Ranking",
  "/reports": "Reports",
  "/settings": "Settings"
};

function Layout() {
  const location = useLocation();

  return (
    <div className="app-layout">

      <Sidebar />

      <div className="main-content">

        <Navbar title={titles[location.pathname] || "Dashboard"} />

        <main className="page-container">
          <Outlet />
        </main>

        <footer>
          Best Outgoing MCA Student Portal © 2026–27
        </footer>

      </div>

    </div>
  );
}

export default Layout;