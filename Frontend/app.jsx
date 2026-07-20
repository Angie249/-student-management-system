import { useEffect, useMemo, useState } from "react";

const API = "http://localhost:5000/api/students";

const initialForm = {
  name: "",
  email: "",
  age: "",
  major: "",
  status: "Active",
};

export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch Students
  const fetchStudents = async (term = "") => {
    setLoading(true);

    try {
      const url = term
        ? `${API}?search=${encodeURIComponent(term)}`
        : API;

      const res = await fetch(url);
      const data = await res.json();
      setStudents(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load students");
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudents(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  // Handle form change
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const method = editingId ? "PUT" : "POST";
      const url = editingId ? `${API}/${editingId}` : API;

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const err = await res.json();
        return alert(err.error);
      }

      setForm(initialForm);
      setEditingId(null);
      fetchStudents(search);
    } catch (err) {
      console.error(err);
    }
  };

  // Edit
  const editStudent = (student) => {
    setEditingId(student.id);

    setForm({
      name: student.name,
      email: student.email,
      age: student.age,
      major: student.major,
      status: student.status,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete
  const deleteStudent = async (id) => {
    if (!window.confirm("Delete this student?")) return;

    await fetch(`${API}/${id}`, {
      method: "DELETE",
    });

    fetchStudents(search);
  };

  // Cancel edit
  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  const stats = useMemo(() => {
    return {
      total: students.length,
      active: students.filter((s) => s.status === "Active").length,
      inactive: students.filter((s) => s.status === "Inactive").length,
    };
  }, [students]);

  return (
    <div
      style={{
        maxWidth: 1200,
        margin: "40px auto",
        padding: 20,
        fontFamily: "Arial",
      }}
    >
      <h1
        style={{
          textAlign: "center",
          color: "#2563eb",
        }}
      >
        🎓 Student Management System
      </h1>

      {/* Stats */}

      <div
        style={{
          display: "flex",
          gap: 20,
          marginTop: 30,
          marginBottom: 30,
        }}
      >
        <Stat title="Students" value={stats.total} color="#2563eb" />
        <Stat title="Active" value={stats.active} color="#16a34a" />
        <Stat title="Inactive" value={stats.inactive} color="#dc2626" />
      </div>

      {/* Form */}

      <div
        style={{
          background: "white",
          padding: 20,
          borderRadius: 10,
          boxShadow: "0 2px 8px rgba(0,0,0,.1)",
        }}
      >
        <h2>{editingId ? "Update Student" : "Add Student"}</h2>

        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
              gap: 15,
            }}
          >
            <input
              placeholder="Full Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <input
              placeholder="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <input
              placeholder="Age"
              name="age"
              type="number"
              value={form.age}
              onChange={handleChange}
            />

            <input
              placeholder="Major"
              name="major"
              value={form.major}
              onChange={handleChange}
              required
            />

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>

          <div
            style={{
              marginTop: 20,
              display: "flex",
              gap: 10,
            }}
          >
            <button style={buttonBlue}>
              {editingId ? "Update Student" : "Add Student"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                style={buttonGray}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Search */}

      <input
        style={{
          width: "100%",
          marginTop: 30,
          marginBottom: 20,
          padding: 12,
          fontSize: 16,
        }}
        placeholder="Search by name, email or major..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <h3>Loading...</h3>
      ) : (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            background: "white",
            boxShadow: "0 2px 8px rgba(0,0,0,.1)",
          }}
        >
          <thead
            style={{
              background: "#2563eb",
              color: "white",
            }}
          >
            <tr>
              <th style={th}>Name</th>
              <th style={th}>Email</th>
              <th style={th}>Age</th>
              <th style={th}>Major</th>
              <th style={th}>Status</th>
              <th style={th}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {students.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    textAlign: "center",
                    padding: 30,
                  }}
                >
                  No students found.
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student.id}>
                  <td style={td}>{student.name}</td>
                  <td style={td}>{student.email}</td>
                  <td style={td}>{student.age}</td>
                  <td style={td}>{student.major}</td>

                  <td style={td}>
                    <span
                      style={{
                        padding: "6px 12px",
                        borderRadius: 20,
                        color: "white",
                        background:
                          student.status === "Active"
                            ? "#16a34a"
                            : "#dc2626",
                      }}
                    >
                      {student.status}
                    </span>
                  </td>

                  <td style={td}>
                    <button
                      onClick={() => editStudent(student)}
                      style={buttonGreen}
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteStudent(student.id)}
                      style={buttonRed}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

function Stat({ title, value, color }) {
  return (
    <div
      style={{
        flex: 1,
        background: color,
        color: "white",
        padding: 20,
        borderRadius: 10,
        textAlign: "center",
      }}
    >
      <h2>{value}</h2>
      <p>{title}</p>
    </div>
  );
}

const th = {
  padding: 15,
};

const td = {
  padding: 15,
  borderBottom: "1px solid #ddd",
};

const buttonBlue = {
  background: "#2563eb",
  color: "white",
  border: "none",
  padding: "10px 18px",
  cursor: "pointer",
  borderRadius: 6,
};

const buttonGreen = {
  background: "#16a34a",
  color: "white",
  border: "none",
  padding: "8px 14px",
  cursor: "pointer",
  borderRadius: 5,
  marginRight: 8,
};

const buttonRed = {
  background: "#dc2626",
  color: "white",
  border: "none",
  padding: "8px 14px",
  cursor: "pointer",
  borderRadius: 5,
};

const buttonGray = {
  background: "#6b7280",
  color: "white",
  border: "none",
  padding: "10px 18px",
  cursor: "pointer",
  borderRadius: 6,
};