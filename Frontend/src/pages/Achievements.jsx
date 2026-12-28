
import { useEffect, useState } from "react";
import { PageHeader } from "../components/Common";
import API from "../services/api";
import { useLocation } from "react-router-dom";
function Achievements() {
  const location = useLocation();

  const selectedSemester =
    location.state?.semester || "SEMESTER_1";
  const [achievements, setAchievements] = useState([]);

  const [form, setForm] = useState({
    title: "",
    category: "Technical",
    maxMarks: "",
    semester: "SEMESTER_1"
  });

  const [editingId, setEditingId] = useState(null);
  const [filterSemester, setFilterSemester] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch achievements
  const fetchAchievements = async () => {

    try {
      setLoading(true);
      setError("");

      const response = await API.get("/achievements");

      setAchievements(response.data);

    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        "Failed to load achievements."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, []);

  // Handle input changes
  function handleChange(e) {

    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value
    });
  }

  // Reset form
  function resetForm() {

    setForm({
      title: "",
      category: "Technical",
      maxMarks: "",
      semester: "SEMESTER_1"
    });

    setEditingId(null);
  }

  // Create or Update achievement
  async function handleSubmit(e) {

    e.preventDefault();

    try {

      setSaving(true);
      setError("");

      const achievementData = {
        title: form.title.trim(),
        category: form.category,
        maxMarks: Number(form.maxMarks),
        semester: form.semester
      };

      if (editingId) {

        await API.put(
          `/achievements/${editingId}`,
          achievementData
        );

        alert("Achievement updated successfully!");

      } else {

        await API.post(
          "/achievements",
          achievementData
        );

        alert("Achievement created successfully!");
      }

      resetForm();
      await fetchAchievements();

    } catch (err) {

      console.error(err);

      setError(
        err.response?.data?.message ||
        err.response?.data ||
        "Unable to save achievement."
      );

    } finally {
      setSaving(false);
    }
  }

  // Edit achievement
  function editAchievement(achievement) {

    setEditingId(achievement.id);

    setForm({
      title: achievement.title,
      category: achievement.category,
      maxMarks: achievement.maxMarks,
      semester: achievement.semester
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  // Delete achievement
  async function deleteAchievement(id) {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this achievement?"
    );

    if (!confirmDelete) return;

    try {

      setError("");

      await API.delete(`/achievements/${id}`);

      alert("Achievement deleted successfully!");

      await fetchAchievements();

    } catch (err) {

      console.error(err);

      setError(
        err.response?.data?.message ||
        "Unable to delete achievement."
      );
    }
  }

  // Filter achievements
  const filteredAchievements = filterSemester
    ? achievements.filter(
        (a) => a.semester === filterSemester
      )
    : achievements;

  return (
    <>
      <PageHeader
        title="Achievement Management"
        description="Create and manage student achievements."
      />

      {/* Achievement Form */}
      <form
        className="form-card"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          name="title"
          placeholder="Achievement Name"
          required
          value={form.title}
          onChange={handleChange}
        />

        <select
          name="category"
          value={form.category}
          onChange={handleChange}
        >
          <option>Technical</option>
          <option>Sports</option>
          <option>Cultural</option>
          <option>Leadership</option>
          <option>Placement</option>
          <option>Academic</option>
          <option>Social Service</option>
        </select>
        <input
          type="number"
          name="maxMarks"
          placeholder="Maximum Marks"
          min="0.01"
          step="0.01"
          required
          value={form.maxMarks}
          onChange={handleChange}
        />

        <select
          name="semester"
          value={form.semester}
          onChange={handleChange}
          required
        >
          {Array.from({ length: 4 }, (_, i) => (
            <option
              key={i}
              value={`SEMESTER_${i + 1}`}
            >
              Semester {i + 1}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="primary-button"
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : editingId
              ? "Update Achievement"
              : "Create Achievement"}
        </button>

        {editingId && (
          <button
            type="button"
            className="secondary-button"
            onClick={resetForm}
          >
            Cancel Edit
          </button>
        )}

      </form>

      {/* Error Message */}
      {error && (
        <p className="error-message">
          {typeof error === "string"
            ? error
            : "Something went wrong."}
        </p>
      )}

      {/* Achievement List */}
      <div className="table-card">

        <div className="table-header">

          <h3>Achievement List</h3>

          <select
            value={filterSemester}
            onChange={(e) =>
              setFilterSemester(e.target.value)
            }
          >
            <option value="">All Semesters</option>

            {Array.from({ length: 4 }, (_, i) => (
              <option
                key={i}
                value={`SEMESTER_${i + 1}`}
              >
                Semester {i + 1}
              </option>
            ))}

          </select>

        </div>

        {loading ? (
          <p>Loading achievements...</p>
        ) : (
          <div className="table-responsive">

            <table>

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Achievement</th>
                  <th>Category</th>
                  <th>Maximum Marks</th>
                  <th>Semester</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredAchievements.length > 0 ? (

                  filteredAchievements.map((achievement) => (

                    <tr key={achievement.id}>

                      <td>{achievement.id}</td>

                      <td>{achievement.title}</td>

                      <td>{achievement.category}</td>

                      <td>{achievement.maxMarks}</td>

                      <td>
                        {achievement.semester.replace(
                          "SEMESTER_",
                          "Semester "
                        )}
                      </td>

                      <td>

                        <button
                          type="button"
                          onClick={() =>
                            editAchievement(achievement)
                          }
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            deleteAchievement(achievement.id)
                          }
                        >
                          Delete
                        </button>

                      </td>

                    </tr>

                  ))

                ) : (

                  <tr>
                    <td colSpan="6">
                      No achievements found.
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>
        )}

      </div>
    </>
  );
}

export default Achievements;
