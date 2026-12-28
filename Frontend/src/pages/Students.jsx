
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader, DataTable } from "../components/Common";
import API from "../services/api";

function Students() {

  const [students, setStudents] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    rollNo: "",
    name: "",
    email: "",
    semester: "Semester 1"
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load students from MySQL through Spring Boot
  async function loadStudents() {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/students");

      setStudents(response.data);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Unable to load students."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  // Add student to database
  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await API.post("/students", {
        rollNo: form.rollNo.trim().toUpperCase(),
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        semester: form.semester
      });

      setMessage(
        `Student ${response.data.name} added successfully!`
      );

      setForm({
        rollNo: "",
        name: "",
        email: "",
        semester: "Semester 1"
      });

      setShowForm(false);

      await loadStudents();

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Unable to add student."
      );
    } finally {
      setSaving(false);
    }
  }

  // Convert API response into DataTable rows
  const tableData = students.map((student) => [
    student.rollNo,
    student.name,
    student.email,
    student.semester
  ]);

  return (
    <>
      <PageHeader
        title="Student Management"
        description="Manage MCA student information."
      />

      {message && (
        <p className="success-message">{message}</p>
      )}

      {error && (
        <p className="error-message">{error}</p>
      )}

      <button
        className="primary-button"
        onClick={() => {
          setShowForm(!showForm);
          setError("");
          setMessage("");
        }}
      >
        <Plus size={18} /> Add Student
      </button>

      {showForm && (
        <form
          className="form-card"
          onSubmit={handleSubmit}
        >

          <input
            type="text"
            placeholder="Student Roll Number"
            required
            value={form.rollNo}
            onChange={(e) =>
              setForm({ ...form, rollNo: e.target.value })
            }
          />

          <input
            type="text"
            placeholder="Student Name"
            required
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />

          <input
            type="email"
            placeholder="Student Email"
            required
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <select
            value={form.semester}
            onChange={(e) =>
              setForm({ ...form, semester: e.target.value })
            }
          >
            {[1, 2, 3, 4].map((semester) => (
              <option key={semester}>
                Semester {semester}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="primary-button"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Student"}
          </button>

        </form>
      )}

      <div className="table-card">

        <div className="table-heading">
          <h3>Student Records</h3>
        </div>

        {loading ? (
          <p>Loading students...</p>
        ) : students.length === 0 ? (
          <p>No students found.</p>
        ) : (
          <DataTable
            columns={[
              "Student RollNo",
              "Student Name",
              "Email",
              "Semester"
            ]}
            data={tableData}
          />
        )}

      </div>
    </>
  );
}

export default Students;
