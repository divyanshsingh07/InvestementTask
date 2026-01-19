import React, { useMemo, useState } from "react";
import { apiFetch } from "./api.js";

const Card = ({ title, children, tone = "primary" }) => (
  <section className={`card card-${tone}`}>
    <div className="card-header">
      <span className="card-title">{title}</span>
      <span className="card-badge" aria-hidden="true" />
    </div>
    <div className="card-body">{children}</div>
  </section>
);

const ReferralNode = ({ node }) => {
  if (!node) return null;
  return (
    <li className="tree-node">
      <div className="tree-label">
        <span className="tree-name">{node.name}</span>
        <span className="tree-email">{node.email}</span>
      </div>
      {node.referrals?.length > 0 && (
        <ul className="tree-branch">
          {node.referrals.map((child) => (
            <ReferralNode key={child._id} node={child} />
          ))}
        </ul>
      )}
    </li>
  );
};

const SectionHeader = ({ title, subtitle, actions }) => (
  <div className="section-header">
    <div>
      <h2>{title}</h2>
      {subtitle && <p className="section-sub">{subtitle}</p>}
    </div>
    {actions && <div className="section-actions">{actions}</div>}
  </div>
);

export default function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem("authToken") || ""
  );
  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    password: "",
    referredBy: ""
  });
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: ""
  });
  const [investmentForm, setInvestmentForm] = useState({
    amount: 1000,
    plan: "Basic",
    durationDays: 30
  });
  const [dashboard, setDashboard] = useState(null);
  const [referrals, setReferrals] = useState(null);
  const [profile, setProfile] = useState(null);
  const [activityLog, setActivityLog] = useState([]);
  const [loading, setLoading] = useState(false);

  const isAuthed = useMemo(() => Boolean(token), [token]);
  const computedTotals = useMemo(() => {
    if (!dashboard) {
      return {
        totalInvestment: 0,
        totalROI: 0,
        totalLevelIncome: 0
      };
    }

    const totalInvestment =
      typeof dashboard.totalInvestment === "number"
        ? dashboard.totalInvestment
        : (dashboard.investments || []).reduce(
            (sum, inv) => sum + Number(inv.amount || 0),
            0
          );

    return {
      totalInvestment,
      totalROI: Number(dashboard.totalROI || 0),
      totalLevelIncome: Number(dashboard.totalLevelIncome || 0)
    };
  }, [dashboard]);

  const log = (message, tone = "info") => {
    setActivityLog((prev) => [
      { id: `${Date.now()}-${Math.random()}`, message, tone },
      ...prev
    ]);
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: registerForm.name,
        email: registerForm.email,
        password: registerForm.password,
        referredBy: registerForm.referredBy || undefined
      };
      const data = await apiFetch("/api/auth/register", {
        method: "POST",
        body: payload
      });
      log(`Registered user: ${data.userId}`, "success");
    } catch (error) {
      log(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: loginForm
      });
      setToken(data.token);
      localStorage.setItem("authToken", data.token);
      log("Login successful", "success");
    } catch (error) {
      log(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setToken("");
    localStorage.removeItem("authToken");
    log("Logged out", "info");
  };

  const handleCreateInvestment = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const payload = {
        amount: Number(investmentForm.amount),
        plan: investmentForm.plan,
        durationDays: Number(investmentForm.durationDays)
      };
      const data = await apiFetch("/api/investments", {
        method: "POST",
        body: payload,
        token
      });
      log(`Investment created: ${data.investment._id}`, "success");
      await fetchDashboard();
    } catch (error) {
      log(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/api/dashboard", { token });
      setDashboard(data);
      log("Dashboard refreshed", "success");
    } catch (error) {
      log(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchReferralTree = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/api/referrals/tree", { token });
      setReferrals(data);
      log("Referral tree loaded", "success");
    } catch (error) {
      log(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const runIncome = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/api/admin/run-income", {
        method: "POST",
        token
      });
      log(data.message, "success");
      await fetchDashboard();
    } catch (error) {
      log(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const testProtected = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/api/test/protected", { token });
      setProfile(data.user || null);
      log(`Protected OK: ${data.user?.email || "user"}`, "success");
    } catch (error) {
      log(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const copyUserId = async () => {
    if (!profile?._id) return;
    try {
      await navigator.clipboard.writeText(profile._id);
      log("User ID copied", "success");
    } catch (error) {
      log("Copy failed", "error");
    }
  };

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="hero-label">Investment Console</p>
          <h1>Backend Control Panel</h1>
          <p className="hero-sub">
            Use this workspace to register, authenticate, and manage investments.
          </p>
        </div>
        <nav className="hero-nav">
          <a href="#auth">Auth</a>
          <a href="#investments">Investments</a>
          <a href="#dashboard">Dashboard</a>
          <a href="#referrals">Referrals</a>
          <a href="#admin">Admin</a>
        </nav>
        <div className="hero-actions">
          <button
            className="btn btn-outline"
            type="button"
            onClick={fetchDashboard}
            disabled={!isAuthed || loading}
          >
            Refresh Dashboard
          </button>
          <button
            className="btn btn-outline"
            type="button"
            onClick={fetchReferralTree}
            disabled={!isAuthed || loading}
          >
            Load Referrals
          </button>
          <button
            className="btn btn-outline"
            type="button"
            onClick={testProtected}
            disabled={!isAuthed || loading}
          >
            Test Protected
          </button>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={handleLogout}
            disabled={!isAuthed || loading}
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="sections">
        <section id="auth" className="section">
          <SectionHeader
            title="Authentication"
            subtitle="Register and login to enable protected APIs."
            actions={
              <button
                className="btn btn-outline"
                type="button"
                onClick={testProtected}
                disabled={!isAuthed || loading}
              >
                Fetch my user ID
              </button>
            }
          />
          <div className="grid">
            <Card title="Register User" tone="primary">
          <form onSubmit={handleRegister} className="form">
            <label>
              Full name
              <input
                value={registerForm.name}
                onChange={(e) =>
                  setRegisterForm((prev) => ({
                    ...prev,
                    name: e.target.value
                  }))
                }
                placeholder="Jane Doe"
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={registerForm.email}
                onChange={(e) =>
                  setRegisterForm((prev) => ({
                    ...prev,
                    email: e.target.value
                  }))
                }
                placeholder="name@example.com"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={registerForm.password}
                onChange={(e) =>
                  setRegisterForm((prev) => ({
                    ...prev,
                    password: e.target.value
                  }))
                }
                placeholder="Minimum 6 characters"
                required
              />
            </label>
            <label>
              Referred by (optional user id)
              <input
                value={registerForm.referredBy}
                onChange={(e) =>
                  setRegisterForm((prev) => ({
                    ...prev,
                    referredBy: e.target.value
                  }))
                }
                placeholder="User id"
              />
            </label>
            <button className="btn" type="submit" disabled={loading}>
              Create account
            </button>
          </form>
        </Card>

            <Card title="Login" tone="accent">
              <form onSubmit={handleLogin} className="form">
                <label>
                  Email
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={(e) =>
                      setLoginForm((prev) => ({
                        ...prev,
                        email: e.target.value
                      }))
                    }
                    placeholder="name@example.com"
                    required
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(e) =>
                      setLoginForm((prev) => ({
                        ...prev,
                        password: e.target.value
                      }))
                    }
                    placeholder="Your password"
                    required
                  />
                </label>
                <button className="btn" type="submit" disabled={loading}>
                  Get token
                </button>
                <p className="hint">
                  Token is stored locally so you can use all protected APIs.
                </p>
              </form>
            </Card>

            <Card title="My User ID" tone="primary">
              <div className="stack">
                {profile?._id ? (
                  <>
                    <div className="id-box">
                      <span>{profile._id}</span>
                    </div>
                    <button
                      className="btn btn-outline"
                      type="button"
                      onClick={copyUserId}
                      disabled={loading}
                    >
                      Copy user ID
                    </button>
                  </>
                ) : (
                  <p className="hint">
                    Click "Fetch my user ID" after logging in.
                  </p>
                )}
              </div>
            </Card>
          </div>
        </section>

        <section id="investments" className="section">
          <SectionHeader
            title="Investments"
            subtitle="Create new investments linked to the logged-in user."
          />
          <div className="grid">
            <Card title="Create Investment" tone="primary">
              <form onSubmit={handleCreateInvestment} className="form">
                <label>
                  Amount
                  <input
                    type="number"
                    min="1"
                    value={investmentForm.amount}
                    onChange={(e) =>
                      setInvestmentForm((prev) => ({
                        ...prev,
                        amount: e.target.value
                      }))
                    }
                    required
                  />
                </label>
                <label>
                  Plan
                  <input
                    value={investmentForm.plan}
                    onChange={(e) =>
                      setInvestmentForm((prev) => ({
                        ...prev,
                        plan: e.target.value
                      }))
                    }
                    placeholder="Basic"
                    required
                  />
                </label>
                <label>
                  Duration (days)
                  <input
                    type="number"
                    min="1"
                    value={investmentForm.durationDays}
                    onChange={(e) =>
                      setInvestmentForm((prev) => ({
                        ...prev,
                        durationDays: e.target.value
                      }))
                    }
                    required
                  />
                </label>
                <button
                  className="btn"
                  type="submit"
                  disabled={!isAuthed || loading}
                >
                  Create investment
                </button>
              </form>
            </Card>
          </div>
        </section>

        <section id="dashboard" className="section">
          <SectionHeader
            title="Dashboard"
            subtitle="Totals and investment list for the logged-in user."
            actions={
              <button
                className="btn btn-outline"
                type="button"
                onClick={fetchDashboard}
                disabled={!isAuthed || loading}
              >
                Load dashboard
              </button>
            }
          />
          <div className="grid">
            <Card title="Overview" tone="accent">
              <div className="stack">
                {dashboard && (
                  <div className="metrics">
                    <div>
                      <span>Total investment</span>
                      <strong>{computedTotals.totalInvestment}</strong>
                    </div>
                    <div>
                      <span>Total ROI</span>
                      <strong>{computedTotals.totalROI}</strong>
                    </div>
                    <div>
                      <span>Level income</span>
                      <strong>{computedTotals.totalLevelIncome}</strong>
                    </div>
                  </div>
                )}
                {!dashboard && (
                  <p className="hint">
                    Load the dashboard to see totals and recent investments.
                  </p>
                )}
              </div>
            </Card>

            <Card title="Investments" tone="primary">
              <div className="stack">
                {dashboard?.investments?.length > 0 && (
                  <div className="table">
                    {dashboard.investments.map((inv) => (
                      <div key={inv._id} className="table-row">
                        <span>{inv.plan}</span>
                        <span>{inv.amount}</span>
                        <span>{inv.status}</span>
                      </div>
                    ))}
                  </div>
                )}
                {!dashboard?.investments?.length && (
                  <p className="hint">No investments yet.</p>
                )}
              </div>
            </Card>
          </div>
        </section>

        <section id="referrals" className="section">
          <SectionHeader
            title="Referral Tree"
            subtitle="Nested view of user referrals."
            actions={
              <button
                className="btn btn-outline"
                type="button"
                onClick={fetchReferralTree}
                disabled={!isAuthed || loading}
              >
                Load referrals
              </button>
            }
          />
          <div className="grid">
            <Card title="Hierarchy" tone="primary">
              <div className="stack">
                {referrals && (
                  <ul className="tree-root">
                    <ReferralNode node={referrals} />
                  </ul>
                )}
                {!referrals && (
                  <p className="hint">Load referrals to visualize the hierarchy.</p>
                )}
              </div>
            </Card>
          </div>
        </section>

        <section id="admin" className="section">
          <SectionHeader
            title="Admin Tools"
            subtitle="Manual controls for protected services."
          />
          <div className="grid">
            <Card title="Manual Income Run" tone="accent">
              <div className="stack">
                <p className="hint">
                  Use this to trigger daily income calculation on demand.
                </p>
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={runIncome}
                  disabled={!isAuthed || loading}
                >
                  Run income job
                </button>
              </div>
            </Card>

            <Card title="Activity Log" tone="primary">
              <div className="log">
                {activityLog.length === 0 && (
                  <p className="hint">No events yet. Start by logging in.</p>
                )}
                {activityLog.map((entry) => (
                  <div key={entry.id} className={`log-item ${entry.tone}`}>
                    <span>{entry.message}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
