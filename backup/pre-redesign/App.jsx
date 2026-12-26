
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import EmployeeDirectory from "./pages/admin/EmployeeDirectory";
import SessionHistory from "./pages/SessionHistory";

const navigation = [
  {
    title: "WORKSPACE",
    items: [
      { id: "overview", label: "Overview", icon: "◈" },
      { id: "employees", label: "Employee Directory", icon: "♙" },
      { id: "departments", label: "Departments", icon: "▦" },
      { id: "documents", label: "Documents", icon: "▤" },
      { id: "sessions", label: "Login & Sessions", icon: "◷" }
    ]
  },
  {
    title: "ADMINISTRATION",
    adminOnly: true,
    items: [
      { id: "approvals", label: "User Approvals", icon: "◎" },
      { id: "users", label: "User Management", icon: "♧" },
      { id: "roles", label: "Roles & Permissions", icon: "⚙" },
      { id: "audit", label: "Audit Logs", icon: "◷" }
    ]
  }
];

function Login() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to sign in."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <div className="brand">
          <div className="brand-mark">H</div>
          <div>
            <h2>HOUSE OF NIKKI</h2>
            <span>EMPLOYEE MANAGEMENT</span>
          </div>
        </div>

        <div className="visual-content">
          <span className="eyebrow">
            PEOPLE. PERFORMANCE. PROGRESS.
          </span>

          <h1>Better people management starts here.</h1>

          <p>
            A smarter workspace to manage your people,
            organisation and workforce operations.
          </p>

          <div className="visual-stat">
            <div className="stat-line" />
            <span>
              One platform. Complete workforce visibility.
            </span>
          </div>
        </div>

        <div className="visual-footer">
          HOUSE OF NIKKI DIGITAL <span>© 2026</span>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="mobile-brand">
            <div className="brand-mark">H</div>
            <span>HOUSE OF NIKKI</span>
          </div>

          <div className="form-heading">
            <span className="eyebrow">WELCOME BACK</span>
            <h2>Sign in to your workspace</h2>
            <p>
              Enter your credentials to access your account.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="email">Work email</label>

            <input
              id="email"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />

            <label htmlFor="password">Password</label>

            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <button
              className="primary-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
              <span>→</span>
            </button>
          </form>

          <div className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register">Create account</Link>
          </div>

          <div className="security-note">
            <span>✦</span> Secure access to your organisation's workspace
          </div>
        </div>
      </section>
    </main>
  );
}

function Register() {
  const { register } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      await register(fullName.trim(), email.trim(), password);

      setMessage(
        "Registration submitted. Your account is awaiting administrator approval."
      );

      setFullName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration could not be completed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <div className="brand">
          <div className="brand-mark">H</div>
          <div>
            <h2>HOUSE OF NIKKI</h2>
            <span>EMPLOYEE MANAGEMENT</span>
          </div>
        </div>

        <div className="visual-content">
          <span className="eyebrow">
            YOUR WORKSPACE STARTS HERE
          </span>

          <h1>One organisation. One connected workforce.</h1>

          <p>
            Create your account and connect to your organisation's
            employee management workspace.
          </p>
        </div>

        <div className="visual-footer">
          HOUSE OF NIKKI DIGITAL <span>© 2026</span>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="form-heading">
            <span className="eyebrow">GET STARTED</span>
            <h2>Create your account</h2>
            <p>
              Your registration will be reviewed by an administrator.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="fullName">Full name</label>

            <input
              id="fullName"
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              required
            />

            <label htmlFor="registerEmail">Work email</label>

            <input
              id="registerEmail"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <label htmlFor="registerPassword">
              Create password
            </label>

            <input
              id="registerPassword"
              type="password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            {message && (
              <div className="form-success" role="status">
                {message}
              </div>
            )}

            <button
              className="primary-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
              <span>→</span>
            </button>
          </form>

          <div className="auth-switch">
            Already registered?{" "}
            <Link to="/login">Sign in</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function Dashboard() {
  const { user, logout } = useAuth();

  const [activePage, setActivePage] = useState("overview");
  const [search, setSearch] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const role = user?.role_name || user?.role || "Employee";
  const isAdmin = role === "Administrator";

  const pageNames = {
    overview: "Overview",
    employees: "Employee Directory",
    departments: "Departments",
    documents: "Documents",
    sessions: "Login & Sessions",
    approvals: "User Approvals",
    users: "User Management",
    roles: "Roles & Permissions",
    audit: "Audit Logs"
  };

  const descriptions = {
    overview: "Your organisation at a glance.",
    employees: "Explore and manage employee records.",
    departments: "Organisation structure and departments.",
    documents: "Employee document management.",
    sessions: "Review your account's login and device history.",
    approvals: "Review employee registration requests.",
    users: "Manage organisation user accounts.",
    roles: "Control roles and access permissions.",
    audit: "Review important system activity."
  };

  const visibleNavigation = navigation.filter(
    (group) => !group.adminOnly || isAdmin
  );

  const selectPage = (page) => {
    setActivePage(page);
    setSearch("");
    setProfileOpen(false);
    setLogoutError("");
  };

  const handleLogout = async () => {
    if (logoutLoading) return;

    setLogoutError("");
    setLogoutLoading(true);

    try {
      await logout();
    } catch (error) {
      setLogoutError(
        error.message || "Logout failed. Please try again."
      );
    } finally {
      setLogoutLoading(false);
    }
  };

  return (
    <main className="dashboard-page">
      <aside className="dashboard-sidebar">
        <div className="brand">
          <div className="brand-mark">H</div>

          <div>
            <h2>HOUSE OF NIKKI</h2>
            <span>WORKSPACE</span>
          </div>
        </div>

        <div className="workspace-label">
          <span className="workspace-dot" />
          HOUSE OF NIKKI DIGITAL
        </div>

        <nav className="sidebar-navigation">
          {visibleNavigation.map((group) => (
            <div key={group.title}>
              <p className="nav-caption">{group.title}</p>

              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={
                    activePage === item.id
                      ? "nav-active"
                      : "nav-item"
                  }
                  onClick={() => selectPage(item.id)}
                >
                  <span className="nav-icon">
                    {item.icon}
                  </span>

                  {item.label}

                  {item.id === "approvals" && (
                    <span className="nav-indicator" />
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="avatar">
              {(user?.full_name || "U")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="sidebar-user-info">
              <strong>
                {user?.full_name || "Workspace User"}
              </strong>
              <small>{role}</small>
            </div>
          </div>

          {logoutError && (
            <div className="form-error" role="alert">
              {logoutError}
            </div>
          )}

          <button
            className="logout-button"
            type="button"
            onClick={handleLogout}
            disabled={logoutLoading}
          >
            {logoutLoading ? "Signing out..." : "↗ Sign out"}
          </button>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-separator">/</span>
            <strong>{pageNames[activePage]}</strong>
          </div>

          <div className="topbar-actions">
            <div className="global-search">
              <span>⌕</span>

              <input
                type="search"
                placeholder="Search workspace..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <kbd>⌘ K</kbd>
            </div>

            <button
              className="profile-button"
              type="button"
              onClick={() => setProfileOpen(!profileOpen)}
              aria-label="Toggle profile menu"
              aria-expanded={profileOpen}
            >
              <div className="avatar">
                {(user?.full_name || "U")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <span>⌄</span>
            </button>

            {profileOpen && (
              <div className="profile-dropdown">
                <strong>{user?.full_name}</strong>
                <small>{user?.email}</small>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logoutLoading}
                >
                  {logoutLoading ? "Signing out..." : "Sign out"}
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="dashboard-content">
          <div className="page-heading">
            <div>
              <span className="eyebrow">
                HOUSE OF NIKKI / EMS
              </span>

              <h1>
                {activePage === "overview"
                  ? `Welcome back, ${
                      user?.full_name?.split(" ")[0] || "there"
                    }.`
                  : pageNames[activePage]}
              </h1>

              <p>{descriptions[activePage]}</p>
            </div>

            <div className="page-date">
              <span>YOUR WORKSPACE</span>
              <strong>{role}</strong>
            </div>
          </div>

          {activePage === "overview" ? (
            <>
              <div className="section-heading">
                <div>
                  <h2>Workspace overview</h2>
                  <p>
                    Your employee management workspace.
                  </p>
                </div>

                <span className="live-status">
                  <span />
                  WORKSPACE
                </span>
              </div>

              <div className="overview-grid">
                <button
                  className="overview-card"
                  type="button"
                  onClick={() => selectPage("employees")}
                >
                  <span className="overview-icon">♙</span>
                  <span className="overview-card-label">
                    PEOPLE
                  </span>
                  <strong>Employee Directory</strong>
                  <small>
                    View and manage employee records
                  </small>
                  <span className="card-arrow">↗</span>
                </button>

                <button
                  className="overview-card"
                  type="button"
                  onClick={() => selectPage("departments")}
                >
                  <span className="overview-icon">▦</span>
                  <span className="overview-card-label">
                    STRUCTURE
                  </span>
                  <strong>Departments</strong>
                  <small>
                    Explore your organisation structure
                  </small>
                  <span className="card-arrow">↗</span>
                </button>

                <button
                  className="overview-card"
                  type="button"
                  onClick={() => selectPage("documents")}
                >
                  <span className="overview-icon">▤</span>
                  <span className="overview-card-label">
                    RECORDS
                  </span>
                  <strong>Documents</strong>
                  <small>
                    Employee documents and records
                  </small>
                  <span className="card-arrow">↗</span>
                </button>

                <button
                  className="overview-card"
                  type="button"
                  onClick={() => selectPage("sessions")}
                >
                  <span className="overview-icon">◷</span>
                  <span className="overview-card-label">
                    ACCOUNT SECURITY
                  </span>
                  <strong>Login & Sessions</strong>
                  <small>
                    Review your login activity and devices
                  </small>
                  <span className="card-arrow">↗</span>
                </button>

                {isAdmin && (
                  <button
                    className="overview-card"
                    type="button"
                    onClick={() => selectPage("approvals")}
                  >
                    <span className="overview-icon">◎</span>
                    <span className="overview-card-label">
                      ADMINISTRATION
                    </span>
                    <strong>User Approvals</strong>
                    <small>
                      Review registration requests
                    </small>
                    <span className="card-arrow">↗</span>
                  </button>
                )}
              </div>

              <div className="workspace-note">
                <div className="note-symbol">✦</div>

                <div>
                  <strong>Your workspace is ready</strong>
                  <p>
                    Select a workspace section to get started.
                    Live workforce statistics will appear here
                    when the corresponding data services are connected.
                  </p>
                </div>
              </div>
            </>
          ) : activePage === "employees" ? (
            <EmployeeDirectory />
          ) : activePage === "sessions" ? (
            <SessionHistory />
          ) : (
            <div className="module-placeholder">
              <div className="module-placeholder-icon">◈</div>

              <span className="eyebrow">
                WORKSPACE MODULE
              </span>

              <h2>{pageNames[activePage]}</h2>

              <p>
                This module's interface and backend integration
                will be developed next. No sample employee data
                is being displayed.
              </p>

              <button
                type="button"
                onClick={() => selectPage("overview")}
              >
                ← Back to overview
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        Loading House of Nikki EMS...
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to={user ? "/dashboard" : "/login"}
            replace
          />
        }
      />

      <Route
        path="/login"
        element={
          user ? <Navigate to="/dashboard" replace /> : <Login />
        }
      />

      <Route
        path="/register"
        element={
          user ? <Navigate to="/dashboard" replace /> : <Register />
        }
      />

      <Route
        path="/dashboard"
        element={
          user ? <Dashboard /> : <Navigate to="/login" replace />
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
