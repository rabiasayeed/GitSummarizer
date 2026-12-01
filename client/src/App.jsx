
import { useEffect, useState } from "react";
import Header from "./components/Header";
import AuthModal from "./components/AuthModal";
import RepositorySearch from "./components/RepositorySearch";
import SummaryResult from "./components/SummaryResult";
import FeatureStrip from "./components/FeatureStrip";
import HistoryPage from "./pages/HistoryPage";
import { analyzeRepository, getHistory } from "./services/api";

const API_URL = "http://localhost:5000/api";

function AdminPanel({ user }) {
  const [section, setSection] = useState("dashboard");
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [repositories, setRepositories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let active = true;

    const loadAdminData = async () => {
      try {
        setLoading(true);
        setError("");

        const token = user?.session?.access_token;

        if (!token) {
          throw new Error("Your session has expired. Please log in again.");
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [
          dashboardResponse,
          usersResponse,
          repositoriesResponse,
        ] = await Promise.all([
          fetch(`${API_URL}/admin/dashboard`, { headers }),
          fetch(`${API_URL}/admin/users`, { headers }),
          fetch(`${API_URL}/admin/repositories`, { headers }),
        ]);

        const dashboardData = await dashboardResponse.json();
        const usersData = await usersResponse.json();
        const repositoriesData = await repositoriesResponse.json();

        if (
          !dashboardResponse.ok ||
          !usersResponse.ok ||
          !repositoriesResponse.ok
        ) {
          throw new Error(
            dashboardData.message ||
              usersData.message ||
              repositoriesData.message ||
              "Unable to load admin information."
          );
        }

        if (active) {
          setDashboard(dashboardData.data);
          setUsers(usersData.data || []);
          setRepositories(repositoriesData.data || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load admin dashboard.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadAdminData();

    return () => {
      active = false;
    };
  }, [user]);

  // Promote or demote a user.
  const updateRole = async (userId, newRole) => {
    try {
      setUpdatingUserId(userId);
      setActionMessage("");
      setActionError("");

      const token = user?.session?.access_token;

      if (!token) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/admin/users/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ role: newRole }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not update user role.");
      }

      // Update the users table immediately.
      setUsers((currentUsers) =>
        currentUsers.map((item) =>
          item.id === userId
            ? { ...item, role: newRole }
            : item
        )
      );

      // Update recent users in the dashboard.
      setDashboard((currentDashboard) => {
        if (!currentDashboard) return currentDashboard;

        return {
          ...currentDashboard,
          recentUsers: currentDashboard.recentUsers?.map((item) =>
            item.id === userId
              ? { ...item, role: newRole }
              : item
          ),
        };
      });

      setActionMessage(
        `User role successfully changed to ${newRole}.`
      );
    } catch (err) {
      setActionError(
        err.message || "Something went wrong while updating the role."
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  const cardClass =
    "rounded-xl border border-emerald-100/10 bg-[#111c19] p-6";

  const buttonClass = (active) =>
    `rounded-lg px-4 py-2 text-sm font-semibold transition ${
      active
        ? "bg-[#9ae5c2] text-[#0b1110]"
        : "border border-emerald-100/15 text-gray-300 hover:bg-white/5"
    }`;

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl px-6 py-16 text-center">
        <p className="text-[#9ae5c2]">
          Loading administrator dashboard...
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="rounded-xl border border-red-400/20 bg-red-950/30 p-6 text-red-200">
          {error}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-sm text-[#9ae5c2]">
            GITSUMMARIZER ADMINISTRATION
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Welcome, {user?.name || user?.email}
          </p>
        </div>

        <span className="rounded-full border border-[#9ae5c2]/30 bg-[#9ae5c2]/10 px-4 py-2 text-sm text-[#9ae5c2]">
          ADMIN
        </span>
      </div>

      {/* Admin navigation */}
      <div className="mb-8 flex flex-wrap gap-3">
        <button
          className={buttonClass(section === "dashboard")}
          onClick={() => setSection("dashboard")}
        >
          Overview
        </button>

        <button
          className={buttonClass(section === "users")}
          onClick={() => setSection("users")}
        >
          User Management
        </button>

        <button
          className={buttonClass(section === "repositories")}
          onClick={() => setSection("repositories")}
        >
          Repository Analyses
        </button>
      </div>

      {/* Dashboard overview */}
      {section === "dashboard" && (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className={cardClass}>
              <p className="text-sm text-gray-400">
                Total Registered Users
              </p>

              <h2 className="mt-3 text-4xl font-bold text-[#9ae5c2]">
                {dashboard?.totalUsers ?? 0}
              </h2>
            </div>

            <div className={cardClass}>
              <p className="text-sm text-gray-400">
                Total Repository Analyses
              </p>

              <h2 className="mt-3 text-4xl font-bold text-[#9ae5c2]">
                {dashboard?.totalAnalyses ?? 0}
              </h2>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {/* Recent users */}
            <div className={cardClass}>
              <h2 className="mb-5 text-xl font-semibold">
                Recent Users
              </h2>

              {dashboard?.recentUsers?.length ? (
                <div className="space-y-4">
                  {dashboard.recentUsers.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap justify-between gap-2 border-b border-white/10 pb-3"
                    >
                      <div>
                        <p className="font-medium">
                          {item.name || "Unnamed"}
                        </p>

                        <p className="text-sm text-gray-400">
                          {item.email}
                        </p>
                      </div>

                      <span className="text-xs text-[#9ae5c2]">
                        {item.role}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">
                  No users found.
                </p>
              )}
            </div>

            {/* Recent analyses */}
            <div className={cardClass}>
              <h2 className="mb-5 text-xl font-semibold">
                Recent Repository Analyses
              </h2>

              {dashboard?.recentAnalyses?.length ? (
                <div className="space-y-4">
                  {dashboard.recentAnalyses.map((item) => (
                    <div
                      key={item.id}
                      className="border-b border-white/10 pb-3"
                    >
                      <p className="font-medium">
                        {item.repo_name || item.repo_url}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {item.repo_url}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">
                  No analyses found.
                </p>
              )}
            </div>
          </div>
        </>
      )}

      {/* User management */}
      {section === "users" && (
        <div className={cardClass}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              Registered Users
            </h2>

            <span className="text-sm text-gray-400">
              {users.length} users
            </span>
          </div>

          {/* Success message */}
          {actionMessage && (
            <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
              {actionMessage}
            </div>
          )}

          {/* Error message */}
          {actionError && (
            <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {actionError}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="border-b border-white/10 text-gray-400">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Joined</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {users.map((item) => {
                  const isCurrentUser = item.id === user.id;
                  const isUpdating = updatingUserId === item.id;

                  return (
                    <tr
                      key={item.id}
                      className="border-b border-white/5"
                    >
                      <td className="p-3">
                        {item.name || "—"}
                      </td>

                      <td className="p-3">
                        {item.email}
                      </td>

                      <td className="p-3">
                        <span
                          className={
                            item.role === "ADMIN"
                              ? "font-semibold text-[#9ae5c2]"
                              : "text-gray-300"
                          }
                        >
                          {item.role}
                        </span>
                      </td>

                      <td className="p-3 text-gray-400">
                        {item.created_at
                          ? new Date(
                              item.created_at
                            ).toLocaleDateString()
                          : "—"}
                      </td>

                      <td className="p-3">
                        {isCurrentUser ? (
                          <span className="text-xs text-gray-500">
                            Your account
                          </span>
                        ) : (
                          <button
                            onClick={() =>
                              updateRole(
                                item.id,
                                item.role === "ADMIN"
                                  ? "USER"
                                  : "ADMIN"
                              )
                            }
                            disabled={isUpdating || updatingUserId !== null}
                            className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                              item.role === "ADMIN"
                                ? "border border-red-400/30 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                                : "bg-[#9ae5c2] text-[#0b1110] hover:bg-white"
                            }`}
                          >
                            {isUpdating
                              ? "Updating..."
                              : item.role === "ADMIN"
                              ? "Make User"
                              : "Make Admin"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {!users.length && (
                  <tr>
                    <td
                      colSpan="5"
                      className="p-5 text-center text-gray-400"
                    >
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="mt-5 text-xs text-gray-500">
            You cannot change your own administrator role.
            The backend also prevents demoting the last administrator.
          </p>
        </div>
      )}

      {/* Repository analyses */}
      {section === "repositories" && (
        <div className={cardClass}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              Repository Analyses
            </h2>

            <span className="text-sm text-gray-400">
              {repositories.length} analyses
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="border-b border-white/10 text-gray-400">
                <tr>
                  <th className="p-3">Repository</th>
                  <th className="p-3">Owner</th>
                  <th className="p-3">Commit</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>

              <tbody>
                {repositories.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-white/5"
                  >
                    <td className="p-3">
                      {item.repo_url ? (
                        <a
                          href={item.repo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#9ae5c2] hover:underline"
                        >
                          {item.repo_name || item.repo_url}
                        </a>
                      ) : (
                        item.repo_name || "—"
                      )}
                    </td>

                    <td className="p-3">
                      {item.owner || "—"}
                    </td>

                    <td className="p-3 text-gray-400">
                      {item.commit_sha
                        ? item.commit_sha.slice(0, 8)
                        : "Latest"}
                    </td>

                    <td className="p-3 text-gray-400">
                      {item.created_at
                        ? new Date(
                            item.created_at
                          ).toLocaleDateString()
                        : "—"}
                    </td>
                  </tr>
                ))}

                {!repositories.length && (
                  <tr>
                    <td
                      colSpan="4"
                      className="p-5 text-center text-gray-400"
                    >
                      No repository analyses found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

export default function App() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("analyze");
  const [authMode, setAuthMode] = useState(null);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("gitsummarizer_user") || "null"
      );
    } catch {
      localStorage.removeItem("gitsummarizer_user");
      return null;
    }
  });

  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }

    let active = true;

    getHistory(user)
      .then(({ data }) => {
        if (active) {
          setHistory(data.data || []);
        }
      })
      .catch(() => {
        if (active) {
          setHistory([]);
        }
      });

    return () => {
      active = false;
    };
  }, [user]);

  const analyze = async (event) => {
    event.preventDefault();

    if (!user) {
      setError("Please log in to analyze a repository.");
      setAuthMode("login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const { data } = await analyzeRepository(url, user);

      setResult(data.data);

      setHistory((items) => [
        data.data,
        ...items.filter((item) => item.id !== data.data.id),
      ]);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not analyze this repository."
      );
    } finally {
      setLoading(false);
    }
  };

  const authenticated = (nextUser) => {
    setUser(nextUser);

    localStorage.setItem(
      "gitsummarizer_user",
      JSON.stringify(nextUser)
    );

    setTab("analyze");
    setResult(null);
    setError("");
    setAuthMode(null);
  };

  const signOut = () => {
    setUser(null);
    localStorage.removeItem("gitsummarizer_user");

    setUrl("");
    setResult(null);
    setHistory([]);
    setError("");
    setLoading(false);
    setTab("analyze");
    setAuthMode(null);
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[#0b1110] text-[#f1f7f3]">
      <Header
        tab={tab}
        setTab={setTab}
        historyCount={user ? history.length : 0}
        user={user}
        onLogin={() => setAuthMode("login")}
        onRegister={() => setAuthMode("register")}
        onSignOut={signOut}
      />

      <main>
        {!user ? (
          <section className="mx-auto flex min-h-[70vh] max-w-5xl flex-col items-center justify-center px-6 py-20 text-center">
            <p className="mb-5 font-mono text-sm text-[#9ae5c2]">
              YOUR AI-POWERED GITHUB ASSISTANT
            </p>

            <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">
              Understand Any GitHub Repository
              <span className="text-[#9ae5c2]"> Faster.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-gray-400">
              Explore repository insights, understand codebases,
              discover important features and generate release notes
              with the power of AI.
            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <button
                onClick={() => setAuthMode("login")}
                className="rounded-lg bg-[#9ae5c2] px-7 py-3 font-semibold text-[#0b1110] hover:bg-white"
              >
                Login to Continue
              </button>

              <button
                onClick={() => setAuthMode("register")}
                className="rounded-lg border border-[#9ae5c2]/40 px-7 py-3 font-semibold text-[#9ae5c2] hover:bg-[#9ae5c2]/10"
              >
                Create Account
              </button>
            </div>

            <div className="mt-16 w-full">
              <FeatureStrip />
            </div>
          </section>
        ) : (
          <>
            <div className="mx-auto flex max-w-6xl flex-wrap gap-3 px-6 pt-6">
              <button
                onClick={() => setTab("analyze")}
                className={`rounded-lg px-4 py-2 text-sm ${
                  tab === "analyze"
                    ? "bg-[#9ae5c2] font-semibold text-[#0b1110]"
                    : "border border-white/10 text-gray-300"
                }`}
              >
                Analyze
              </button>

              <button
                onClick={() => setTab("history")}
                className={`rounded-lg px-4 py-2 text-sm ${
                  tab === "history"
                    ? "bg-[#9ae5c2] font-semibold text-[#0b1110]"
                    : "border border-white/10 text-gray-300"
                }`}
              >
                History
              </button>

              {user.role === "ADMIN" && (
                <button
                  onClick={() => setTab("admin")}
                  className={`rounded-lg px-4 py-2 text-sm ${
                    tab === "admin"
                      ? "bg-[#9ae5c2] font-semibold text-[#0b1110]"
                      : "border border-white/10 text-gray-300"
                  }`}
                >
                  Admin Panel
                </button>
              )}
            </div>

            {tab === "admin" && user.role === "ADMIN" ? (
              <AdminPanel user={user} />
            ) : tab === "history" ? (
              <HistoryPage
                history={history}
                onSelect={(item) => {
                  setResult(item);
                  setTab("analyze");
                }}
              />
            ) : (
              <>
                {!result ? (
                  <>
                    <RepositorySearch
                      url={url}
                      setUrl={setUrl}
                      onSubmit={analyze}
                      loading={loading}
                    />

                    {error && (
                      <div className="mx-auto -mt-12 mb-10 max-w-[620px] rounded-lg border border-red-300/30 bg-red-950/30 px-4 py-3 text-center text-sm text-red-200">
                        {error}
                      </div>
                    )}

                    <FeatureStrip />
                  </>
                ) : (
                  <>
                    <SummaryResult result={result} />

                    <div className="mx-auto max-w-[1020px] px-6 pb-10">
                      <button
                        onClick={() => {
                          setResult(null);
                          setError("");
                        }}
                        className="text-sm text-[#9ae5c2] underline underline-offset-4 hover:text-white"
                      >
                        Analyze another repository
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
          </>
        )}
      </main>

      <footer className="flex flex-col justify-between gap-3 border-t border-emerald-100/10 px-5 py-7 font-mono text-[11px] text-[#64766f] sm:flex-row sm:px-[6vw]">
        <span className="text-[#9ae5c2]">GitSummarizer</span>
        <span>Built for developers who value clarity.</span>
        <span>GitHub API · AI summaries · Supabase</span>
      </footer>

      {authMode && (
        <AuthModal
          mode={authMode}
          onClose={() => setAuthMode(null)}
          onAuthenticated={authenticated}
          onError={setError}
        />
      )}
    </div>
  );
}
