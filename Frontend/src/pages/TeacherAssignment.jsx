
import { useEffect, useState } from "react";
import { PageHeader } from "../components/Common";
import API from "../services/api";
import { useLocation } from "react-router-dom";


function FacultyAssignment() {
  const location = useLocation();

  const selectedSemester =
    location.state?.semester || "SEMESTER_1";
  // Store data
  const [assignments, setAssignments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [achievements, setAchievements] = useState([]);

  // Form data
  const [form, setForm] = useState({
    facultyId: "",
    achievementId: "",
    semester: "1"
  });

  // Loading states
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Messages
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");


  // =====================================
  // 1. LOAD ALL DATA
  // =====================================

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {

    try {

      setLoading(true);
      setError("");

      const [
        facultyRes,
        achievementRes,
        assignmentRes
      ] = await Promise.all([

        API.get("/faculty"),
        API.get("/achievements"),
        API.get("/assignments")

      ]);

      console.log("Faculty:", facultyRes.data);
      console.log("Achievements:", achievementRes.data);
      console.log("Assignments:", assignmentRes.data);

      // Handle array or paginated response
      const facultyData = Array.isArray(facultyRes.data)
        ? facultyRes.data
        : facultyRes.data?.content || [];

      const achievementData = Array.isArray(achievementRes.data)
        ? achievementRes.data
        : achievementRes.data?.content || [];

      const assignmentData = Array.isArray(assignmentRes.data)
        ? assignmentRes.data
        : assignmentRes.data?.content || [];

      setFaculty(facultyData);
      setAchievements(achievementData);
      setAssignments(assignmentData);

    } catch (err) {

      console.error("Loading error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Unable to load assignment data."
      );

    } finally {

      setLoading(false);

    }
  }


  // =====================================
  // 2. HANDLE FORM INPUT
  // =====================================

  function handleChange(e) {

    const { name, value } = e.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));

  }


  // =====================================
  // 3. ASSIGN FACULTY
  // =====================================

  async function assignFaculty(e) {

    e.preventDefault();

    setError("");
    setSuccess("");

    // Validation
    if (
      !form.facultyId ||
      !form.achievementId ||
      !form.semester
    ) {

      setError(
        "Please select Faculty, Achievement and Semester."
      );

      return;
    }

    try {

      setSaving(true);

      // Request body matching Spring Boot record
      const requestData = {

        facultyId: Number(form.facultyId),

        achievementId: Number(form.achievementId),

        semester: Number(form.semester)

      };

      console.log("Assignment Request:", requestData);

      const response = await API.post(
        "/assignments",
        requestData
      );

      console.log("Assignment Response:", response.data);

      // Add newly created assignment
      setAssignments(previous => [
        ...previous,
        response.data
      ]);

      setSuccess("Faculty assigned successfully!");

      // Reset form
      setForm({
        facultyId: "",
        achievementId: "",
        semester: "1"
      });

    } catch (err) {

      console.error("Assignment error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Unable to assign Faculty."
      );

    } finally {

      setSaving(false);

    }

  }


  // =====================================
  // 4. DELETE ASSIGNMENT
  // =====================================

  async function deleteAssignment(id) {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this assignment?"
    );

    if (!confirmDelete) return;

    setError("");
    setSuccess("");

    try {

      await API.delete(`/assignments/${id}`);

      setAssignments(previous =>
        previous.filter(item => item.id !== id)
      );

      setSuccess("Assignment deleted successfully!");

    } catch (err) {

      console.error("Delete error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Unable to delete assignment."
      );

    }

  }


  // =====================================
  // 5. REFRESH ASSIGNMENTS
  // =====================================

  async function refreshAssignments() {

    try {

      const response = await API.get("/assignments");

      setAssignments(
        Array.isArray(response.data)
          ? response.data
          : response.data?.content || []
      );

    } catch (err) {

      console.error("Refresh error:", err);

      setError("Unable to refresh assignments.");

    }

  }


  // =====================================
  // 6. GET ERROR MESSAGE
  // =====================================

  function getErrorMessage(err) {

    return (
      err.response?.data?.message ||
      err.response?.data?.detail ||
      err.message ||
      "Something went wrong."
    );

  }


  // =====================================
  // 7. FRONTEND UI
  // =====================================

  return (

    <>

      <PageHeader
        title="Faculty Assignment"
        description="Assign achievements to responsible faculty members."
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
      {/* ASSIGNMENT FORM */}
      {/* ================================= */}

      <form
        className="form-card"
        onSubmit={assignFaculty}
      >

        {/* FACULTY DROPDOWN */}

        <label>Select Faculty</label>

        <select
          name="facultyId"
          value={form.facultyId}
          onChange={handleChange}
          required
          disabled={loading || faculty.length === 0}
        >

          <option value="">
            -- Select Faculty --
          </option>

          {faculty.map(item => (

            <option
              key={item.id}
              value={item.id}
            >
              {item.name} ({item.email})
            </option>

          ))}

        </select>

        {faculty.length === 0 && !loading && (
          <small>No faculty records available.</small>
        )}


        {/* ACHIEVEMENT DROPDOWN */}

        <label>Select Achievement</label>

        <select
          name="achievementId"
          value={form.achievementId}
          onChange={handleChange}
          required
          disabled={loading || achievements.length === 0}
        >

          <option value="">
            -- Select Achievement --
          </option>

          {achievements.map(item => (

            <option
              key={item.id}
              value={item.id}
            >
              {item.title || item.name}
            </option>

          ))}

        </select>

        {achievements.length === 0 && !loading && (
          <small>No achievements available.</small>
        )}


        {/* SEMESTER DROPDOWN */}

        <label>Select Semester</label>

        <select
          name="semester"
          value={form.semester}
          onChange={handleChange}
          required
        >

          {[1, 2, 3, 4].map(semester => (

            <option
              key={semester}
              value={semester}
            >
              Semester {semester}
            </option>

          ))}

        </select>


        {/* SUBMIT BUTTON */}

        <button
          type="submit"
          className="primary-button"
          disabled={
            saving ||
            loading ||
            faculty.length === 0 ||
            achievements.length === 0
          }
        >

          {saving
            ? "Assigning..."
            : "Assign Faculty"
          }

        </button>

      </form>


      {/* ================================= */}
      {/* ASSIGNMENT TABLE */}
      {/* ================================= */}

      <div className="table-card">

        <div className="table-header">

          <h3>Assigned Faculty</h3>
        </div>


        {loading ? (

          <p>Loading assignments...</p>

        ) : assignments.length === 0 ? (

          <p>No Faculty assignments found.</p>

        ) : (

          <div className="table-responsive">

            <table>

              <thead>

                <tr>
                  <th>Sr. No.</th>
                  <th>Faculty</th>
                  <th>Achievement</th>
                  <th>Semester</th>
                  <th>Action</th>
                </tr>

              </thead>


              <tbody>

                {assignments.map((item, index) => (

                  <tr key={item.id}>

                    <td>{index + 1}</td>

                    <td>
                      {item.facultyName || "Unknown Faculty"}
                    </td>

                    <td>
                      {item.achievementTitle || "Unknown Achievement"}
                    </td>

                    <td>
                      Semester {item.semester}
                    </td>

                    <td>

                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => deleteAssignment(item.id)}
                      >
                        Delete
                      </button>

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

export default FacultyAssignment;
