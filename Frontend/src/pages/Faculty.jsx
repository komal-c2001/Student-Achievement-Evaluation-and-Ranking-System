
import { useEffect, useState } from "react";
import { PageHeader } from "../components/Common";
import API from "../services/api";

function Faculty() {
  const [faculty, setFaculty] = useState([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch faculty members
  async function loadFaculty() {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/faculty");

      setFaculty(response.data);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Unable to load faculty members."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFaculty();
  }, []);

  // Add faculty member
  async function addFaculty(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await API.post("/faculty", {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password
      });

      setMessage(
        response.data.message ||
        "Faculty added successfully."
      );

      setForm({
        name: "",
        email: "",
        password: ""
      });

      await loadFaculty();

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Unable to add faculty. Please check the backend."
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete/deactivate faculty member
  async function deleteFaculty(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to deactivate this faculty member?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);
      setError("");
      setMessage("");

      const response = await API.delete(`/faculty/${id}`);

      setMessage(
        response.data.message ||
        "Faculty deactivated successfully."
      );

      await loadFaculty();

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Unable to deactivate faculty member."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Faculty Management"
        description="Add and manage faculty members."
      />

      {/* Success message */}
      {message && (
        <p className="success-message">{message}</p>
      )}

      {/* Error message */}
      {error && (
        <p className="error-message">{error}</p>
      )}

      {/* Add Faculty Form */}
      <form className="form-card" onSubmit={addFaculty}>

        <input
          type="text"
          placeholder="Faculty Name"
          required
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <input
          type="email"
          placeholder="Faculty Email"
          required
          value={form.email}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />

        <input
          type="password"
          placeholder="Faculty Password (minimum 8 characters)"
          minLength={8}
          required
          value={form.password}
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
        />

        <button
          type="submit"
          className="primary-button"
          disabled={saving}
        >
          {saving ? "Adding..." : "Add Faculty"}
        </button>

      </form>

      {/* Faculty Table */}
      <div className="table-card">

        <div className="table-heading">
          <h3>Faculty Members</h3>
        </div>

        {loading ? (
          <p>Loading faculty members...</p>
        ) : faculty.length === 0 ? (
          <p>No faculty members found.</p>
        ) : (
          <table className="data-table">

            <thead>
              <tr>
                <th>Faculty ID</th>
                <th>Faculty Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {faculty.map((item) => (
                <tr key={item.id}>
                  <td>
                    F{String(item.id).padStart(3, "0")}
                  </td>

                  <td>{item.name}</td>

                  <td>{item.email}</td>

                  <td>
                    {item.active ? "Active" : "Inactive"}
                  </td>

                  <td>
                    {item.active && (
                      <button
                        type="button"
                        className="delete-button"
                        disabled={deletingId === item.id}
                        onClick={() => deleteFaculty(item.id)}
                      >
                        {deletingId === item.id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        )}

      </div>
    </>
  );
}

export default Faculty;
