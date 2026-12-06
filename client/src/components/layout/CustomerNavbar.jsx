
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingBag,
  Heart,
  UserRound,
  Menu,
  X,
  ChevronDown,
  LogOut,
  ArrowRight,
  User,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

function CustomerNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");

  const fullName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    "My Account";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const handleLogout = () => {
    setProfileOpen(false);
    setMenuOpen(false);
    logout();
    navigate("/", { replace: true });
  };

  const handleSearch = (e) => {
    e.preventDefault();

    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
      setSearch("");
      setMenuOpen(false);
      setProfileOpen(false);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `relative py-2 text-[13px] font-semibold tracking-wide transition-colors duration-200 ${
      isActive
        ? "text-[#A17C50] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:bg-[#A17C50]"
        : "text-[#5F554B] hover:text-[#A17C50]"
    }`;

  const closeMenus = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#EAE5DE] bg-[#F8F5EF]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[88px] max-w-[1500px] items-center justify-between px-5 sm:px-8 lg:px-14">

        {/* Logo */}
        <Link to="/home" onClick={closeMenus} className="group flex flex-col">
          <span className="text-[27px] font-black tracking-[0.17em] text-[#211B16] transition-colors group-hover:text-[#A17C50]">
            FERNWOOD<span className="text-[#A17C50]">.</span>
          </span>

          <span className="mt-[-2px] text-[9px] font-bold tracking-[0.3em] text-[#968A7D]">
            FURNITURE FOR MODERN LIVING
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-10 lg:flex">
          <NavLink to="/home" className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/products" className={navLinkClass}>
            Shop
          </NavLink>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-5 md:flex">

          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="flex h-11 w-[225px] items-center rounded-full border border-[#E6DED3] bg-white px-4 transition-all duration-200 focus-within:border-[#A17C50] focus-within:shadow-[0_0_0_3px_rgba(161,124,80,0.08)]"
          >
            <Search size={17} className="shrink-0 text-[#A99D90]" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search furniture..."
              className="w-full bg-transparent px-3 text-[12px] text-[#39332D] outline-none placeholder:text-[#B4AAA0]"
            />

            <button type="submit" aria-label="Search">
              <ArrowRight
                size={15}
                className="text-[#A17C50] transition-transform hover:translate-x-1"
              />
            </button>
          </form>

          {/* Shopping Cart */}
          <button
            onClick={() => navigate("/cart")}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#39332D] transition hover:bg-[#EFE8DE] hover:text-[#A17C50]"
            aria-label="Shopping cart"
            title="Shopping cart"
          >
            <ShoppingBag size={21} strokeWidth={1.7} />
          </button>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              aria-label="Open profile menu"
              className="flex items-center gap-2.5 rounded-full border border-[#E6DED3] bg-white py-1.5 pl-2 pr-4 transition hover:border-[#A17C50] hover:shadow-sm"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3EDE4] text-[12px] font-bold text-[#8B5E3C]">
                {initials || <UserRound size={18} />}
              </div>

              <span className="max-w-[115px] truncate text-[12px] font-semibold text-[#39332D]">
                {user?.first_name || "My Account"}
              </span>

              <ChevronDown
                size={14}
                className={`text-[#968A7D] transition-transform ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {profileOpen && (
              <>
                {/* Backdrop */}
                <button
                  type="button"
                  aria-label="Close profile menu"
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setProfileOpen(false)}
                />

                {/* Dropdown */}
                <div className="absolute right-0 top-[58px] z-50 w-[290px] overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white shadow-2xl shadow-[#211B16]/10">

                  {/* User Information */}
                  <div className="flex items-center gap-3 border-b border-[#EEE9E2] bg-[#FAF8F4] px-5 py-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E8DCCB] bg-[#EFE5D8] text-[15px] font-bold tracking-wide text-[#8B5E3C]">
                      {initials || <UserRound size={21} />}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-bold text-[#211B16]">
                        {fullName}
                      </p>

                      <p className="mt-1 truncate text-[11px] font-medium text-[#968A7D]">
                        {user?.email || ""}
                      </p>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="space-y-1 p-2.5">

                    {/* My Profile */}
                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="group flex items-center gap-3 rounded-xl px-3.5 py-3 transition hover:bg-[#F8F5EF]"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F3EDE4] text-[#8B5E3C] transition group-hover:bg-[#EAE0D3]">
                        <User size={17} strokeWidth={1.8} />
                      </div>

                      <span className="flex-1 text-[12px] font-semibold text-[#39332D] transition group-hover:text-[#A17C50]">
                        My Profile
                      </span>

                      <ArrowRight
                        size={14}
                        className="text-[#B5A99B] transition group-hover:translate-x-1 group-hover:text-[#A17C50]"
                      />
                    </Link>

                    {/* My Wishlist */}
                    <Link
                      to="/wishlist"
                      onClick={() => setProfileOpen(false)}
                      className="group flex items-center gap-3 rounded-xl px-3.5 py-3 transition hover:bg-[#F8F5EF]"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F3EDE4] text-[#8B5E3C] transition group-hover:bg-[#EAE0D3]">
                        <Heart size={17} strokeWidth={1.8} />
                      </div>

                      <span className="flex-1 text-[12px] font-semibold text-[#39332D] transition group-hover:text-[#A17C50]">
                        My Wishlist
                      </span>

                      <ArrowRight
                        size={14}
                        className="text-[#B5A99B] transition group-hover:translate-x-1 group-hover:text-[#A17C50]"
                      />
                    </Link>

                    {/* Sign Out */}
                    <div className="my-2 border-t border-[#EEE9E2]" />

                    <button
                      onClick={handleLogout}
                      className="group flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left transition hover:bg-red-50"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-500 transition group-hover:bg-red-100">
                        <LogOut size={17} strokeWidth={1.8} />
                      </div>

                      <span className="text-[12px] font-semibold text-red-600">
                        Sign Out
                      </span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E6DED3] text-[#211B16] transition hover:bg-[#EFE8DE] md:hidden"
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-[#EAE5DE] bg-[#F8F5EF] px-5 pb-6 pt-5 shadow-lg md:hidden">

          {/* Mobile Search */}
          <form
            onSubmit={handleSearch}
            className="mb-6 flex h-12 items-center rounded-full border border-[#E6DED3] bg-white px-4"
          >
            <Search size={17} className="text-[#A99D90]" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search furniture..."
              className="w-full bg-transparent px-3 text-sm outline-none placeholder:text-[#B4AAA0]"
            />

            <button type="submit" aria-label="Search">
              <ArrowRight size={17} className="text-[#A17C50]" />
            </button>
          </form>

          {/* Mobile Links */}
          <nav className="flex flex-col gap-1">
            {[
              { to: "/home", label: "Home" },
              { to: "/products", label: "Shop" },
              { to: "/wishlist", label: "My Wishlist" },
              { to: "/cart", label: "Shopping Cart" },
              { to: "/profile", label: "My Profile" },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-4 py-3 text-[13px] font-semibold text-[#39332D] transition hover:bg-white hover:text-[#A17C50]"
              >
                {item.label}
              </Link>
            ))}

            {/* Mobile User Information */}
            <div className="mt-4 flex items-center gap-3 border-t border-[#EAE5DE] px-4 pt-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFE5D8] text-[12px] font-bold text-[#8B5E3C]">
                {initials || <UserRound size={18} />}
              </div>

              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-[#211B16]">
                  {fullName}
                </p>

                <p className="truncate text-[11px] text-[#968A7D]">
                  {user?.email || ""}
                </p>
              </div>
            </div>

            {/* Mobile Sign Out */}
            <button
              onClick={handleLogout}
              className="mt-3 flex items-center gap-2 rounded-xl px-4 py-3 text-left text-[13px] font-semibold text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}

export default CustomerNavbar;