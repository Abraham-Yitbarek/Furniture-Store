import { NavLink } from "react-router-dom";

const menuItems = [
  {
    label: "Dashboard",
    path: "/admin",
    icon: "⌂",
  },
  {
    label: "Products",
    path: "/admin/products",
    icon: "▣",
  },
  {
    label: "Categories",
    path: "/admin/categories",
    icon: "▤",
  },
  {
    label: "Inventory",
    path: "/admin/inventory",
    icon: "▥",
  },
  {
    label: "Orders",
    path: "/admin/orders",
    icon: "▰",
  },
  {
    label: "Reviews",
    path: "/admin/reviews",
    icon: "★",
  },
  {
    label: "3D Models",
    path: "/admin/3d-models",
    icon: "◇",
  },
];

const AdminSidebar = ({ onNavigate }) => {
  return (
    <aside className="flex h-full w-64 flex-col border-r border-[#DDE3DE] bg-[#031008] text-white">
      <div className="flex h-20 items-center border-b border-white/10 px-6">
        <div>
          <h1 className="text-xl font-semibold tracking-wide">
            Fernwood
          </h1>

          <p className="text-xs text-white/50">
            Admin Panel
          </p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-white/40">
          Management
        </p>

        <div className="space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin"}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-white text-[#031008]"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <span className="flex w-6 justify-center text-base">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="border-t border-white/10 p-4">
        <NavLink
          to="/"
          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-white/60 transition hover:bg-white/10 hover:text-white"
        >
          <span className="flex w-6 justify-center">
            ←
          </span>

          <span>Back to Store</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default AdminSidebar;