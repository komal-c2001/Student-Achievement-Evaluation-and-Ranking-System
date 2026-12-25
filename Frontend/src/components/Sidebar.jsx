import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  UserRoundCog,
  Trophy,
  ClipboardList,
  PencilRuler,
  CalendarDays,
  ChartColumn,
  Medal,
  FileText,
  Settings,
  GraduationCap
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Students", path: "/students", icon: Users },
  { name: "Faculty", path: "/faculty", icon: UserRoundCog },
  { name: "Achievements", path: "/achievements", icon: Trophy },
  { name: "Teacher Assignment", path: "/teacher-assignment", icon: ClipboardList },
  { name: "Marks Entry", path: "/marks-entry", icon: PencilRuler },
  { name: "Semesters", path: "/semesters", icon: CalendarDays },
  { name: "Semester Results", path: "/semester-results", icon: ChartColumn },
  { name: "Final Ranking", path: "/final-ranking", icon: Medal },
  { name: "Reports", path: "/reports", icon: FileText },
  { name: "Settings", path: "/settings", icon: Settings }
];

function Sidebar() {
  return (
    <aside className="sidebar">

      <div className="brand">
        <GraduationCap size={30} />
        <div>
          <h3>BO Student Portal</h3>
          <small>MCA MANAGEMENT</small>
        </div>
      </div>

      <p className="menu-heading">MAIN MENU</p>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive ? "menu-link active" : "menu-link"
              }
              key={item.name}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        Academic Year 2026–27
      </div>

    </aside>
  );
}

export default Sidebar;