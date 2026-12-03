
import { NavLink } from "react-router-dom";

const navigation = [
  {
    name: "Dashboard",
    path: "/",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <rect x="3" y="3" width="7" height="7" rx="1" strokeWidth="1.8" />
        <rect x="14" y="3" width="7" height="7" rx="1" strokeWidth="1.8" />
        <rect x="3" y="14" width="7" height="7" rx="1" strokeWidth="1.8" />
        <rect x="14" y="14" width="7" height="7" rx="1" strokeWidth="1.8" />
      </svg>
    ),
  },
  {
    name: "Products",
    path: "/products",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path
          d="M6 3h12l2 5v13H4V8l2-5Z"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M4 8h16M9 12h6" strokeWidth="1.8" />
      </svg>
    ),
  },
  {
    name: "Categories",
    path: "/categories",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path
          d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10l2 2h6.5A1.5 1.5 0 0 1 20 7.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13Z"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: "Orders",
    path: "/orders",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path
          d="M5 4h14v17H5z"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M8 8h8M8 12h8M8 16h5" strokeWidth="1.8" />
      </svg>
    ),
  },
  {
    name: "Customers",
    path: "/customers",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <circle cx="9" cy="8" r="3" strokeWidth="1.8" />
        <path
          d="M3.5 20a5.5 5.5 0 0 1 11 0M16 11a3 3 0 1 0 0-6M16 14a5.5 5.5 0 0 1 4.5 6"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    name: "Inventory",
    path: "/inventory",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path
          d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="m4.5 7.5 7.5 4 7.5-4M12 12v9" strokeWidth="1.8" />
      </svg>
    ),
  },
  {
    name: "Reviews",
    path: "/reviews",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path
          d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

const Sidebar = ({ mobileOpen, onClose }) => {
  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 cursor-default bg-black/60 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/5 bg-[#031008] text-white shadow-2xl shadow-black/20 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/10 px-7">
          <div>
            <h1 className="text-xl font-semibold tracking-[0.3em] text-[#F8F5EF]">
              FERNWOOD
            </h1>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.25em] text-[#A17C50]">
              Administration
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-white/50 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                d="M6 6l12 12M18 6 6 18"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
            Main Menu
          </p>

          <div className="space-y-1.5">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-[#8B5E3C] text-white shadow-md shadow-black/20"
                      : "text-white/60 hover:bg-white/[0.06] hover:text-[#F8F5EF]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-[#D8C9B6]" />
                    )}

                    <span
                      className={`h-5 w-5 shrink-0 transition-colors ${
                        isActive
                          ? "text-[#F8F5EF]"
                          : "text-white/45 group-hover:text-[#A17C50]"
                      }`}
                    >
                      {item.icon}
                    </span>

                    <span>{item.name}</span>

                    {isActive && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#F8F5EF]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Administrator profile */}
        <div className="shrink-0 border-t border-white/10 p-5">
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.04] p-3 transition-colors hover:bg-white/[0.07]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D8C9B6]/20 bg-[#8B5E3C] text-sm font-semibold text-white shadow-inner">
              A
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#F8F5EF]">
                Administrator
              </p>
              <p className="mt-0.5 truncate text-xs text-white/40">
                Full access
              </p>
            </div>

            <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-[#647A60]" />
          </div>

          <p className="mt-4 text-center text-[10px] tracking-wide text-white/25">
            FERNWOOD ADMIN PANEL
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;