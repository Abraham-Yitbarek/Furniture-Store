
import { useAuth } from "../../context/AuthContext.jsx";

const Topbar = ({ onMenuClick }) => {
  const { admin, logout } = useAuth();

  const firstName = admin?.first_name || "Admin";
  const lastName = admin?.last_name || "";
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#D8C9B6]/60 bg-[#F8F5EF]/95 px-5 backdrop-blur-xl sm:px-8">
      {/* Mobile menu */}
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-xl border border-[#D8C9B6]/70 bg-white p-2.5 text-[#031008] shadow-sm transition hover:bg-[#E9E2D8] lg:hidden"
        aria-label="Open menu"
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
        >
          <path
            d="M4 6h16M4 12h16M4 18h16"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Page context */}
      <div className="hidden lg:block">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A17C50]">
          Fernwood Administration
        </p>
        <p className="mt-1 text-sm font-medium text-[#031008]/60">
          Manage your furniture store
        </p>
      </div>

      {/* Right actions */}
      <div className="ml-auto flex items-center gap-3 sm:gap-5">
        {/* Notifications */}
        <button
          type="button"
          className="relative rounded-xl border border-transparent p-2.5 text-[#031008]/55 transition hover:border-[#D8C9B6]/60 hover:bg-white hover:text-[#8B5E3C]"
          aria-label="Notifications"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path
              d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-[#F8F5EF] bg-[#D69E36]" />
        </button>

        <div className="hidden h-9 w-px bg-[#D8C9B6] sm:block" />

        {/* Administrator */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#8B5E3C] text-xs font-bold text-white shadow-sm ring-1 ring-[#D8C9B6]">
            {initials || "A"}
          </div>

          <div className="hidden min-w-0 sm:block">
            <p className="max-w-36 truncate text-sm font-semibold text-[#031008]">
              {firstName} {lastName}
            </p>
            <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-[#031008]/40">
              Administrator
            </p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="ml-1 inline-flex items-center gap-2 rounded-xl border border-[#D8C9B6]/70 bg-white px-3 py-2.5 text-xs font-semibold text-[#8B5E3C] shadow-sm transition hover:border-[#8B5E3C] hover:bg-[#8B5E3C] hover:text-white sm:ml-2 sm:px-4"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                d="M10 17l5-5-5-5M15 12H3m9-8h7a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-7"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Topbar;