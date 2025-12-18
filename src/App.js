import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

// Direct Railway backend URL
const API_BASE_URL = "https://student-management-api-production-2b04.up.railway.app";

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: "",
    email: "",
    course: "",
  });
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("ALL");

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = () => {
    setLoading(true);
    setError("");

    fetch(`${API_BASE_URL}/students`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch students");
        }
        return response.json();
      })
      .then((data) => {
        setStudents(data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load students");
        setLoading(false);
      });
  };

  const courses = useMemo(() => {
    const set = new Set((students || []).map((s) => s.course));
    return ["ALL", ...Array.from(set)];
  }, [students]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const validateForm = () => {
    if (!form.name || !form.email || !form.course) {
      setError("Please fill all fields");
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(form.email)) {
      setError("Please enter a valid email");
      return false;
    }
    return true;
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) return;

    try {
      const response = await fetch(`${API_BASE_URL}/students`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: 0,
          name: form.name,
          email: form.email,
          course: form.course,
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        console.error("POST /students failed", response.status, text);
        setError("Failed to add student");
        return;
      }

      const newStudent = await response.json();
      setStudents((prev) => [...prev, newStudent]);
      setForm({ name: "", email: "", course: "" });
    } catch (err) {
      console.error(err);
      setError("Failed to add student");
    }
  };

  const handleDeleteStudent = (id) => {
    if (!window.confirm("Delete this student?")) return;

    fetch(`${API_BASE_URL}/students/${id}`, {
      method: "DELETE",
    })
      .then(() => {
        setStudents((prev) => prev.filter((s) => s.id !== id));
      })
      .catch(() => {
        setError("Failed to delete student");
      });
  };

  const filteredStudents = useMemo(() => {
    return (students || []).filter((s) => {
      const name = (s.name || "").toLowerCase();
      const email = (s.email || "").toLowerCase();
      const course = (s.course || "").toLowerCase();

      const term = search.toLowerCase();
      const matchSearch =
        name.includes(term) || email.includes(term) || course.includes(term);

      const matchCourse =
        courseFilter === "ALL" || s.course === courseFilter;

      return matchSearch && matchCourse;
    });
  }, [students, search, courseFilter]);

  if (loading) {
    return <h2 className="center">Loading...</h2>;
  }

  return (
    <div className="page">
      <div className="card">
        <div className="header-row">
          <h1>Student Management</h1>
          <span className="badge">Total: {students.length}</span>
        </div>

        {error && <div className="error">{error}</div>}

        {/* Add student form */}
        <form className="form" onSubmit={handleAddStudent}>
          <input
            type="text"
            name="name"
            placeholder="Full name"
            value={form.name}
            onChange={handleChange}
          />
          <input
            type="email"
            name="email"
            placeholder="Email address"
            value={form.email}
            onChange={handleChange}
          />
          <input
            type="text"
            name="course"
            placeholder="Course (e.g. B.Tech Civil)"
            value={form.course}
            onChange={handleChange}
          />
          <button type="submit">+ Add Student</button>
        </form>

        {/* Search + filter */}
        <div className="toolbar">
          <input
            className="search"
            type="text"
            placeholder="Search by name, email or course"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="filter"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
          >
            {courses.map((c) => (
              <option key={c} value={c}>
                {c === "ALL" ? "All courses" : c}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: "6%" }}>Id</th>
              <th style={{ width: "26%" }}>Name</th>
              <th style={{ width: "34%" }}>Email</th>
              <th style={{ width: "24%" }}>Course</th>
              <th style={{ width: "10%" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: "center", padding: "18px" }}>
                  No students found
                </td>
              </tr>
            ) : (
              filteredStudents.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td>{s.name}</td>
                  <td>{s.email}</td>
                  <td>{s.course}</td>
                  <td>
                    <button
                      className="delete-btn"
                      onClick={() => handleDeleteStudent(s.id)}
                    >
                      ✕ Remove
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
