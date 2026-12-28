
import { useEffect, useState } from "react";
import { PageHeader } from "../components/Common";
import API from "../services/api";
import { useLocation } from "react-router-dom";


function MarksEntry() {

  // =====================================
  // 1. STATES
  // =====================================
  const location = useLocation();

  const selectedSemester =
    location.state?.semester || "SEMESTER_1";
  const [students, setStudents] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [marksList, setMarksList] = useState([]);

  const [form, setForm] = useState({
    studentId: "",
    semester: "",
    achievementId: "",
    marksObtained: ""
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");


  // =====================================
  // 2. HELPER FUNCTION
  // =====================================

  function getArray(data) {
    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.content)) {
      return data.content;
    }

    return [];
  }


  function getErrorMessage(err) {
    return (
      err.response?.data?.message ||
      err.response?.data?.detail ||
      err.message ||
      "Something went wrong."
    );
  }


  // =====================================
  // 3. LOAD STUDENTS, ACHIEVEMENTS,
  //    AND FACULTY ASSIGNMENTS
  // =====================================

  useEffect(() => {
    loadData();
  }, []);


  async function loadData() {

    try {

      setLoading(true);
      setError("");

      const [
        studentRes,
        achievementRes,
        assignmentRes
      ] = await Promise.all([

        API.get("/students"),
        API.get("/achievements"),
        API.get("/assignments")

      ]);

      console.log("Students:", studentRes.data);
      console.log("Achievements:", achievementRes.data);
      console.log("Assignments:", assignmentRes.data);

      setStudents(getArray(studentRes.data));

      setAchievements(getArray(achievementRes.data));

      setAssignments(getArray(assignmentRes.data));

    } catch (err) {

      console.error("Loading error:", err);

      setError(
        "Unable to load data: " + getErrorMessage(err)
      );

    } finally {

      setLoading(false);

    }

  }


  // =====================================
  // 4. GET AVAILABLE SEMESTERS
  //    FROM FACULTY ASSIGNMENTS
  // =====================================

  const semesters = [
    ...new Set(
      assignments.map(item => Number(item.semester))
    )
  ].sort((a, b) => a - b);


  // =====================================
  // 5. GET ACHIEVEMENTS FOR SELECTED
  //    SEMESTER AND FACULTY
  // =====================================

  const availableAchievementIds = assignments
    .filter(
      item => Number(item.semester) === Number(form.semester)
    )
    .map(item => Number(item.achievementId));


  const availableAchievements = achievements.filter(
    item => availableAchievementIds.includes(Number(item.id))
  );


  // =====================================
  // 6. GET SELECTED ACHIEVEMENT
  // =====================================

  const selectedAchievement = achievements.find(
    item => Number(item.id) === Number(form.achievementId)
  );


  const maximumMarks = selectedAchievement
    ? Number(selectedAchievement.maxMarks)
    : 0;


  // =====================================
  // 7. HANDLE FORM CHANGES
  // =====================================

  function handleChange(e) {

    const { name, value } = e.target;

    setError("");
    setSuccess("");

    setForm(previous => {

      const updated = {
        ...previous,
        [name]: value
      };

      // When semester changes, reset achievement
      if (name === "semester") {
        updated.achievementId = "";
        updated.marksObtained = "";
      }

      // When achievement changes, reset marks
      if (name === "achievementId") {
        updated.marksObtained = "";
      }

      return updated;

    });

  }


  // =====================================
  // 8. LOAD MARKS OF SELECTED STUDENT
  // =====================================

  async function loadStudentMarks(studentId) {

    if (!studentId) {

      setMarksList([]);
      return;

    }

    try {

      const response = await API.get(
        `/marks/student/${studentId}`
      );

      console.log("Student Marks:", response.data);

      setMarksList(getArray(response.data));

    } catch (err) {

      console.error("Marks loading error:", err);

      setMarksList([]);

      setError(
        "Unable to load student marks: " +
        getErrorMessage(err)
      );

    }

  }


  // =====================================
  // 9. HANDLE STUDENT SELECTION
  // =====================================

  async function handleStudentChange(e) {

    const studentId = e.target.value;

    setForm(previous => ({
      ...previous,
      studentId: studentId,
      marksObtained: ""
    }));

    setError("");
    setSuccess("");

    await loadStudentMarks(studentId);

  }


  // =====================================
  // 10. SAVE MARKS
  // =====================================

  async function saveMarks(e) {

    e.preventDefault();

    setError("");
    setSuccess("");

    // Validate student
    if (!form.studentId) {

      setError("Please select a student.");
      return;

    }

    // Validate semester
    if (!form.semester) {

      setError("Please select a semester.");
      return;

    }

    // Validate achievement
    if (!form.achievementId) {

      setError("Please select an achievement.");
      return;

    }

    // Validate marks
    if (form.marksObtained === "") {

      setError("Please enter marks.");
      return;

    }

    const marks = Number(form.marksObtained);

    if (
      !Number.isFinite(marks) ||
      marks < 0 ||
      marks > maximumMarks
    ) {

      setError(
        `Marks must be between 0 and ${maximumMarks}.`
      );

      return;

    }

    try {

      setSaving(true);

      // Backend MarkRequest JSON
      const requestData = {

        studentId: Number(form.studentId),

        achievementId: Number(form.achievementId),

        marksObtained: marks

      };

      console.log("Saving Marks:", requestData);

      const response = await API.post(
        "/marks",
        requestData
      );

      console.log("Saved Mark:", response.data);

      setSuccess("Marks saved successfully!");

      // Reset only marks input
      setForm(previous => ({
        ...previous,
        marksObtained: ""
      }));

      // Refresh student marks
      await loadStudentMarks(form.studentId);

    } catch (err) {

      console.error("Save marks error:", err);

      setError(
        getErrorMessage(err)
      );

    } finally {

      setSaving(false);

    }

  }


  // =====================================
  // 11. GET STUDENT DETAILS
  // =====================================

  function getStudentName(studentId) {

    const student = students.find(
      item => Number(item.id) === Number(studentId)
    );

    return student?.name || student?.fullName || "Unknown Student";

  }


  function getStudentRollNumber(studentId) {

    const student = students.find(
      item => Number(item.id) === Number(studentId)
    );

    return (
      student?.rollNumber ||
      student?.rollNo ||
      student?.studentId ||
      studentId
    );

  }


  // =====================================
  // 12. GET ACHIEVEMENT DETAILS
  // =====================================

  function getAchievementName(achievementId) {

    const achievement = achievements.find(
      item => Number(item.id) === Number(achievementId)
    );

    return (
      achievement?.title ||
      achievement?.name ||
      "Unknown Achievement"
    );

  }


  // =====================================
  // 13. FRONTEND UI
  // =====================================

  return (

    <>

      <PageHeader
        title="Marks Entry"
        description="Enter marks for students in achievements assigned to you."
      />


      {/* ERROR MESSAGE */}

      {error && (

        <div className="error-message">
          {error}
        </div>

      )}


      {/* SUCCESS MESSAGE */}

      {success && (

        <div className="success-message">
          {success}
        </div>

      )}


      {/* ================================= */}
      {/* MARKS ENTRY FORM */}
      {/* ================================= */}

      <form
        className="form-card"
        onSubmit={saveMarks}
      >
        {/* STUDENT */}

        <label>Select Student</label>

        <select
          name="studentId"
          value={form.studentId}
          onChange={handleStudentChange}
          required
          disabled={loading}
        >

          <option value="">
            -- Select Student --
          </option>

          {students.map(student => (

            <option
              key={student.id}
              value={student.id}
            >

              {student.name || student.fullName}
              {" ("}
              {student.rollNumber || student.rollNo || student.id}
              {")"}

            </option>

          ))}

        </select>


        {/* SEMESTER */}

        <label>Select Semester</label>

        <select
          name="semester"
          value={form.semester}
          onChange={handleChange}
          required
          disabled={loading || semesters.length === 0}
        >

          <option value="">
            -- Select Semester --
          </option>

          {semesters.map(semester => (

            <option
              key={semester}
              value={semester}
            >
              Semester {semester}
            </option>

          ))}

        </select>


        {/* ACHIEVEMENT */}

        <label>Select Achievement</label>

        <select
          name="achievementId"
          value={form.achievementId}
          onChange={handleChange}
          required
          disabled={!form.semester}
        >

          <option value="">
            -- Select Achievement --
          </option>

          {availableAchievements.map(achievement => (

            <option
              key={achievement.id}
              value={achievement.id}
            >

              {achievement.title || achievement.name}
              {" (Max: "}
              {achievement.maxMarks}
              {")"}

            </option>

          ))}

        </select>

        {form.semester && availableAchievements.length === 0 && (

          <small>
            No achievements assigned in this semester.
          </small>

        )}


        {/* MAXIMUM MARKS */}

        {selectedAchievement && (

          <div className="info-message">

            Maximum Marks: <strong>{maximumMarks}</strong>

          </div>

        )}


        {/* MARKS INPUT */}

        <label>Enter Marks Obtained</label>

        <input
          type="number"
          name="marksObtained"
          placeholder="Enter marks"
          min="0"
          max={maximumMarks}
          step="0.01"
          value={form.marksObtained}
          onChange={handleChange}
          required
          disabled={!form.achievementId}
        />


        {/* SUBMIT BUTTON */}

        <button
          type="submit"
          className="primary-button"
          disabled={
            saving ||
            loading ||
            !form.studentId ||
            !form.achievementId
          }
        >

          {saving ? "Saving Marks..." : "Save Marks"}

        </button>

      </form>


      {/* ================================= */}
      {/* STUDENT MARKS TABLE */}
      {/* ================================= */}

      <div className="table-card">

        <h3>Student Marks Details</h3>

        {!form.studentId ? (

          <p>
            Select a student to view their marks.
          </p>

        ) : marksList.length === 0 ? (

          <p>
            No marks entered for this student.
          </p>

        ) : (

          <div className="table-responsive">

            <table>

              <thead>

                <tr>
                  <th>Sr. No.</th>
                  <th>Student</th>
                  <th>Roll Number</th>
                  <th>Achievement</th>
                  <th>Marks Obtained</th>
                  <th>Maximum Marks</th>
                </tr>

              </thead>


              <tbody>

                {marksList.map((item, index) => (

                  <tr key={item.id || index}>

                    <td>{index + 1}</td>

                    <td>
                      {getStudentName(
                        item.student?.id || form.studentId
                      )}
                    </td>

                    <td>
                      {getStudentRollNumber(
                        item.student?.id || form.studentId
                      )}
                    </td>

                    <td>
                      {item.achievement?.title ||
                        item.achievement?.name ||
                        getAchievementName(item.achievementId)}
                    </td>

                    <td>
                      {item.marksObtained}
                    </td>

                    <td>
                      {item.achievement?.maxMarks ?? "-"}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </>

  );

}

export default MarksEntry;
