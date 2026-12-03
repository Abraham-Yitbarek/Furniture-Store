import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "../components/admin/AdminSidebar.jsx";

const pageTitles = {
  "/admin": "Dashboard",
  "/admin/products": "Products",
  "/admin/categories": "Categories",
  "/admin/inventory": "Inventory",
  "/admin/orders": "Orders",
  "/admin/reviews": "Reviews",
  "/admin/3d-models": "3D Models",
};

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const pageTitle =
    pageTitles[location.pathname] || "Admin Panel";

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#031008]">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        <AdminSidebar
          onNavigate={() => setSidebarOpen(false)}
        />
      </div>

      {/* Main area */}
      <div className="min-h-screen lg:pl-64">

        {/* Header */}
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-[#DDE3DE] bg-[#F8F5EF]/95 px-4 backdrop-blur sm:px-6 lg:px-8">

          <div className="flex items-center gap-4">

            {/* Mobile menu */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#DDE3DE] bg-white px-3 py-2 text-lg lg:hidden"
              aria-label="Open admin menu"
            >
              ☰
            </button>

            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#66736B]">
                Fernwood Admin
              </p>

              <h1 className="text-xl font-semibold">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <div className="text-right">
              <p className="text-sm font-medium">
                Administrator
              </p>

              <p className="text-xs text-[#66736B]">
                Store Management
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#031008] text-sm font-semibold text-white">
              A
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;