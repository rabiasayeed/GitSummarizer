import Icon from "./Icon";

export default function Header({
  tab,
  setTab,
  historyCount,
  user,
  onLogin,
  onRegister,
  onSignOut,
}) {
  return (
    <header className="sticky top-0 z-20 flex min-h-[78px] flex-wrap items-center gap-6 border-b border-emerald-100/10 bg-[#0b1110]/80 px-5 py-3 backdrop-blur-xl sm:gap-14 sm:px-[6vw]">
      {/* Logo */}
      <div className="flex items-center gap-3 text-lg font-bold tracking-tight">
        <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#a9f0cc] to-[#66c497] text-[#102019] shadow-lg shadow-emerald-500/10">
          <Icon name="github" size={21} />
        </span>

        <span>
          Git<span className="text-[#9ae5c2]">Summarizer</span>
        </span>
      </div>

      {/* Navigation: visible only when logged in */}
      {user && (
        <nav className="order-3 flex h-10 w-full gap-7 sm:order-none sm:h-[52px] sm:w-auto">
          <button
            className={`relative text-sm transition ${
              tab === "analyze"
                ? "text-white after:absolute after:inset-x-0 after:bottom-[-1px] after:h-0.5 after:rounded-full after:bg-[#9ae5c2]"
                : "text-[#71847e] hover:text-white"
            }`}
            onClick={() => setTab("analyze")}
          >
            Analyze
          </button>

          <button
            className={`relative text-sm transition ${
              tab === "history"
                ? "text-white after:absolute after:inset-x-0 after:bottom-[-1px] after:h-0.5 after:rounded-full after:bg-[#9ae5c2]"
                : "text-[#71847e] hover:text-white"
            }`}
            onClick={() => setTab("history")}
          >
            History
            <span className="ml-1 rounded-full border border-emerald-200/15 bg-emerald-200/10 px-1.5 py-0.5 font-mono text-[10px] text-[#9ae5c2]">
              {historyCount}
            </span>
          </button>
        </nav>
      )}

      {/* Authentication buttons */}
      <div className="ml-auto flex items-center gap-3">
        {user ? (
          <>
            <span className="max-w-[180px] truncate font-mono text-[11px] text-[#9ae5c2]">
              {user.name || user.email}
            </span>

            <button
              className="font-mono text-[11px] text-[#9ae5c2] hover:text-white"
              onClick={onSignOut}
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <button
              className="text-xs text-[#91a39d] transition hover:text-[#9ae5c2]"
              onClick={onLogin}
            >
              Log in
            </button>

            <button
              className="rounded-lg bg-[#9ae5c2] px-3.5 py-2.5 text-xs font-bold text-[#102019] shadow-lg shadow-emerald-500/10 transition hover:-translate-y-0.5 hover:bg-[#b0f1d1]"
              onClick={onRegister}
            >
              Create account
            </button>
          </>
        )}
      </div>
    </header>
  );
}