
import { useEffect, useMemo, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  Link,
  useNavigate
} from "react-router-dom";

import "./App.css";

const API =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const todayString = () => {
  const d = new Date();

  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// LOGIN AND REGISTER PAGE
function AuthPage({ mode, onAuth }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const navigate = useNavigate();

  const isRegister = mode === "register";

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const response = await fetch(`${API}/auth/${mode}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Request failed");
      }

      if (isRegister) {
        navigate("/login");
      } else {
        onAuth(data);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <div className="logo-mark">✚</div>

        <h1>MediTrack</h1>

        <p className="muted">
          Your daily medicine schedule, made simple.
        </p>

        <h2>{isRegister ? "Create Account" : "Welcome Back"}</h2>

        {isRegister && (
          <label>
            Full Name

            <input
              required
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              placeholder="Enter your name"
            />
          </label>
        )}

        <label>
          Email Address

          <input
            type="email"
            required
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            placeholder="you@example.com"
          />
        </label>

        <label>
          Password

          <input
            type="password"
            minLength="6"
            required
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            placeholder="At least 6 characters"
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="primary full">
          {isRegister ? "Create Account" : "Login"}
        </button>

        <p className="switch">
          {isRegister
            ? "Already registered?"
            : "New to MediTrack?"}

          {" "}

          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Login" : "Create Account"}
          </Link>
        </p>
      </form>
    </div>
  );
}

// DASHBOARD PAGE
function Dashboard({ user, token, onLogout }) {
  const [medicines, setMedicines] = useState([]);
  const [clock, setClock] = useState(new Date());
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    medicineName: "",
    dosage: "",
    date: todayString(),
    time: "",
    notes: ""
  });

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };

  // LOAD MEDICINES
  const loadMedicines = async () => {
    try {
      const response = await fetch(`${API}/medicines`, {
        headers
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load medicines");
      }

      setMedicines(data);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadMedicines();

    const interval = setInterval(() => {
      setClock(new Date());
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  // MEDICINE STATUS
  const reminder = (medicine) => {
    if (medicine.status === "Taken") {
      return "Taken";
    }

    const [hours, minutes] = medicine.time
      .split(":")
      .map(Number);

    const due = new Date(medicine.date);

    due.setHours(hours, minutes, 0, 0);

    const difference = due.getTime() - clock.getTime();

    if (difference < -60000) {
      return "Missed";
    }

    if (difference <= 60000) {
      return "Due Now";
    }

    return "Upcoming";
  };

  // TODAY'S MEDICINES
  const todays = useMemo(() => {
    return medicines
      .filter((medicine) => {
        return (
          new Date(medicine.date).toLocaleDateString("en-CA") ===
          todayString()
        );
      })
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [medicines, clock]);

  // DASHBOARD COUNTS
  const counts = {
    total: todays.length,

    due: todays.filter(
      (m) => reminder(m) === "Due Now"
    ).length,

    upcoming: todays.filter(
      (m) => reminder(m) === "Upcoming"
    ).length,

    missed: todays.filter(
      (m) => reminder(m) === "Missed"
    ).length,

    taken: todays.filter(
      (m) => m.status === "Taken"
    ).length
  };

  // RESET FORM
  const resetForm = () => {
    setEditing(null);

    setForm({
      medicineName: "",
      dosage: "",
      date: todayString(),
      time: "",
      notes: ""
    });
  };

  // ADD OR UPDATE MEDICINE
  const saveMedicine = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const response = await fetch(
        `${API}/medicines${editing ? `/${editing}` : ""}`,
        {
          method: editing ? "PUT" : "POST",
          headers,
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save medicine");
      }

      resetForm();
      await loadMedicines();
    } catch (err) {
      setError(err.message);
    }
  };

  // EDIT MEDICINE
  const editMedicine = (medicine) => {
    const status = reminder(medicine);

    if (status === "Taken" || status === "Missed") {
      return;
    }

    setEditing(medicine._id);

    setForm({
      medicineName: medicine.medicineName,
      dosage: medicine.dosage,
      date: new Date(medicine.date).toLocaleDateString("en-CA"),
      time: medicine.time,
      notes: medicine.notes || ""
    });

    document
      .getElementById("medicine-form")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // DELETE MEDICINE
  const removeMedicine = async (id) => {
    const medicine = medicines.find(
      (m) => m._id === id
    );

    if (!medicine) return;

    const status = reminder(medicine);

    if (status === "Taken" || status === "Missed") {
      return;
    }

    if (
      !window.confirm(
        "Are you sure you want to delete this medicine?"
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`${API}/medicines/${id}`, {
        method: "DELETE",
        headers
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete medicine");
      }

      await loadMedicines();
    } catch (err) {
      setError(err.message);
    }
  };

  // MARK MEDICINE AS TAKEN
  const markTaken = async (medicine) => {
    if (reminder(medicine) === "Missed") {
      return;
    }

    try {
      const response = await fetch(
        `${API}/medicines/${medicine._id}`,
        {
          method: "PUT",
          headers,
          body: JSON.stringify({
            status: "Taken"
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update status");
      }

      await loadMedicines();
    } catch (err) {
      setError(err.message);
    }
  };

  // SEARCH MEDICINES
  const visible = todays.filter((medicine) =>
    medicine.medicineName
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  return (
    <div className="layout">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">
          <span>✚</span>
          <b>MediTrack</b>
        </div>

        <p className="menu-label">MENU</p>

        <a className="side-link active" href="#dashboard">
          ▦ Dashboard
        </a>

        <a className="side-link" href="#medicine-form">
          ＋ Add Medicine
        </a>

        <div className="side-bottom">

          <div className="tip">
            💊

            <h3>Stay on Track!</h3>

            <p>
              Keep your medicine schedule organized.
            </p>
          </div>

          <button className="logout" onClick={onLogout}>
            ↪ Logout
          </button>

        </div>

      </aside>

      {/* MAIN DASHBOARD */}

      <main className="main">

        <header className="topbar">

          <div>
            <h2>Dashboard</h2>
            <p>Medicine management overview</p>
          </div>

          <div className="user-chip">

            <span>
              {(user.name || "U").charAt(0).toUpperCase()}
            </span>

            <div>
              <b>{user.name}</b>
              <small>Personal Dashboard</small>
            </div>

          </div>

        </header>

        {/* HERO SECTION */}

        <section className="hero">

          <div>

            <small>YOUR HEALTH, YOUR PRIORITY</small>

            <h1>Take Care of Yourself!</h1>

            <p>
              Keep track of your daily medicine schedule.
            </p>

            <a className="hero-button" href="#medicine-form">
              ＋ Add New Medicine
            </a>

          </div>

          <div className="hero-art">
            💊
          </div>

        </section>

        {/* STATISTICS */}

        <section className="stats">

          {[
            ["📋", "Total Today", counts.total, ""],
            ["🔔", "Due Now", counts.due, "orange"],
            ["◷", "Upcoming", counts.upcoming, "blue"],
            ["⚠", "Missed", counts.missed, "red"],
            ["✓", "Taken", counts.taken, "green"]
          ].map((item, index) => (

            <article className="stat" key={index}>

              <span>{item[0]}</span>

              <small>{item[1]}</small>

              <b className={item[3]}>
                {item[2]}
              </b>

            </article>

          ))}

        </section>

        {/* MEDICINE LIST */}

        <section className="list-section" id="dashboard">

          <div className="section-head">

            <div>
              <h2>Today's Medicines</h2>
              <p>Your scheduled medicine list</p>
            </div>

            <input
              className="search"
              placeholder="Search medicine..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

          </div>

          {error && (
            <p className="error">{error}</p>
          )}

          {visible.length === 0 ? (

            <div className="empty">
              💊

              <h3>No Medicines Found</h3>

              <p>
                Add a medicine to start your schedule.
              </p>
            </div>

          ) : (

            visible.map((medicine) => {

              const status = reminder(medicine);

              const locked =
                status === "Taken" ||
                status === "Missed";

              return (

                <article
                  className="medicine"
                  key={medicine._id}
                >

                  <div className="pill-icon">
                    💊
                  </div>

                  <div className="med-name">

                    <b>{medicine.medicineName}</b>

                    <span>{medicine.dosage}</span>

                    <small>
                      {medicine.notes || "No additional notes"}
                    </small>

                  </div>

                  <div className="med-time">

                    <b>{medicine.time}</b>

                    <small>
                      {new Date(medicine.date).toLocaleDateString()}
                    </small>

                  </div>

                  <span
                    className={`status ${status
                      .toLowerCase()
                      .replace(" ", "-")}`}
                  >
                    {status}
                  </span>

                  {/* BUTTONS */}

                  <div className="actions">

                    {status !== "Taken" &&
                      status !== "Missed" && (

                        <button
                          className="taken-btn"
                          onClick={() => markTaken(medicine)}
                        >
                          ✓ Taken
                        </button>

                      )}

                    {!locked && (

                      <>

                        <button
                          className="edit-btn"
                          onClick={() => editMedicine(medicine)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => removeMedicine(medicine._id)}
                        >
                          Delete
                        </button>

                      </>

                    )}

                  </div>

                </article>

              );

            })

          )}

        </section>

        {/* ADD MEDICINE FORM */}

        <section className="form-panel" id="medicine-form">

          <div>

            <h2>
              {editing ? "Edit Medicine" : "Add New Medicine"}
            </h2>

            <p>
              Enter your medicine schedule details.
            </p>

          </div>

          <form onSubmit={saveMedicine}>

            <label>
              Medicine Name *

              <input
                required
                value={form.medicineName}
                onChange={(e) =>
                  setForm({
                    ...form,
                    medicineName: e.target.value
                  })
                }
                placeholder="e.g. Vitamin C"
              />

            </label>

            <label>
              Dosage *

              <input
                required
                value={form.dosage}
                onChange={(e) =>
                  setForm({
                    ...form,
                    dosage: e.target.value
                  })
                }
                placeholder="e.g. 1 tablet"
              />

            </label>

            <div className="form-row">

              <label>
                Date *

                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      date: e.target.value
                    })
                  }
                />

              </label>

              <label>
                Time *

                <input
                  type="time"
                  required
                  value={form.time}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      time: e.target.value
                    })
                  }
                />

              </label>

            </div>

            <label>
              Notes

              <input
                value={form.notes}
                onChange={(e) =>
                  setForm({
                    ...form,
                    notes: e.target.value
                  })
                }
                placeholder="e.g. After food"
              />

            </label>

            <div className="form-actions">

              <button className="primary">
                {editing ? "Update Medicine" : "Save Medicine"}
              </button>

              {editing && (

                <button
                  type="button"
                  className="cancel"
                  onClick={resetForm}
                >
                  Cancel
                </button>

              )}

            </div>

          </form>

        </section>

        <footer>
          MediTrack © 2026 | Medicine Reminder Application
        </footer>

      </main>

    </div>
  );
}

// MAIN APPLICATION
function App() {

  const [auth, setAuth] = useState(() => ({

    token: localStorage.getItem("meditrack_token"),

    user: JSON.parse(
      localStorage.getItem("meditrack_user") || "null"
    )

  }));

  const saveAuth = (data) => {

    localStorage.setItem("meditrack_token", data.token);

    localStorage.setItem(
      "meditrack_user",
      JSON.stringify(data.user)
    );

    setAuth({
      token: data.token,
      user: data.user
    });

  };

  const logout = () => {

    localStorage.removeItem("meditrack_token");

    localStorage.removeItem("meditrack_user");

    setAuth({
      token: null,
      user: null
    });

  };

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="/login"
          element={
            auth.token ? (
              <Navigate to="/" />
            ) : (
              <AuthPage
                mode="login"
                onAuth={saveAuth}
              />
            )
          }
        />

        <Route
          path="/register"
          element={
            auth.token ? (
              <Navigate to="/" />
            ) : (
              <AuthPage
                mode="register"
                onAuth={saveAuth}
              />
            )
          }
        />

        <Route
          path="/"
          element={
            auth.token && auth.user ? (

              <Dashboard
                user={auth.user}
                token={auth.token}
                onLogout={logout}
              />

            ) : (

              <Navigate to="/login" />

            )
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" />}
        />

      </Routes>

    </BrowserRouter>

  );

}

export default App;
