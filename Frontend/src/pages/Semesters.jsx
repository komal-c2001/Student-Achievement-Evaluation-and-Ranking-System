
import { useState } from "react";
import {
  CalendarDays,
  Award,
  Users,
  ClipboardList,
  BarChart3,
  CheckCircle
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/Common";

function Semesters() {

  const navigate = useNavigate();

  const [selectedSemester, setSelectedSemester] =
    useState("SEMESTER_1");

  const semesterList = [
    {
      id: "SEMESTER_1",
      name: "Semester 1",
      year: "First Year"
    },
    {
      id: "SEMESTER_2",
      name: "Semester 2",
      year: "First Year"
    },
    {
      id: "SEMESTER_3",
      name: "Semester 3",
      year: "Second Year"
    },
    {
      id: "SEMESTER_4",
      name: "Semester 4",
      year: "Second Year"
    }
  ];

  const selected = semesterList.find(
    (s) => s.id === selectedSemester
  );

  // Navigate with selected semester
  const openModule = (path) => {
    navigate(path, {
      state: {
        semester: selectedSemester
      }
    });
  };

  const modules = [
    {
      title: "Manage Achievements",
      description: "Add and manage semester achievements.",
      icon: Award,
      path: "/achievements"
    },
    {
      title: "Teacher Assignments",
      description: "Assign teachers to semester achievements.",
      icon: Users,
      path: "/teacher-assignment"
    },
    {
      title: "Marks Entry",
      description: "Enter and manage student achievement marks.",
      icon: ClipboardList,
      path: "/marks-entry"
    },
    {
      title: "Student Performance",
      description: "View semester-wise student results.",
      icon: BarChart3,
      path: "/semester-results"
    }
  ];

  return (
    <>
      <PageHeader
        title="Semester Management"
        description="Manage all four MCA semesters."
      />

      {/* Semester Selection */}
      <div className="semester-grid">

        {semesterList.map((semester) => (

          <div
            key={semester.id}
            className={
              selectedSemester === semester.id
                ? "semester-card selected"
                : "semester-card"
            }
            onClick={() => setSelectedSemester(semester.id)}
          >

            <CalendarDays size={30} />

            <h3>{semester.name}</h3>

            <p>{semester.year}</p>

            {selectedSemester === semester.id && (
              <CheckCircle size={20} />
            )}

          </div>

        ))}

      </div>

      {/* Selected Semester */}
      <div className="panel">
        <h3>Selected Semester</h3>

        <h2>{selected?.name}</h2>

        <p>{selected?.year}</p>

        <p>
          Manage achievements, teacher assignments, marks entry
          and student performance for this semester.
        </p>
      </div>

      {/* Semester Modules */}
      <h3 className="section-title">
        Manage {selected?.name}
      </h3>

      <div className="semester-grid">

        {modules.map((module) => {

          const Icon = module.icon;

          return (
            <div
              className="semester-card"
              key={module.title}
              onClick={() => openModule(module.path)}
            >

              <Icon size={30} />

              <h3>{module.title}</h3>

              <p>{module.description}</p>

              <span>Open Module →</span>

            </div>
          );
        })}

      </div>
    </>
  );
}

export default Semesters;
