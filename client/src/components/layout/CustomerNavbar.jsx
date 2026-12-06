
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
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

function CustomerNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const handleSearch = (e) => {
    e.preventDefault();

    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
      setSearch("");
      setMenuOpen(false);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `relative py-2 text-[13px] font-semibold tracking-wide transition-colors duration-200 ${
      isActive
        ? "text-[#A17C50] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:bg-[#A17C50]"
        : "text-[#5F554B] hover:text-[#A17C50]"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-[#EAE5DE] bg-[#F8F5EF]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[88px] max-w-[1500px] items-center justify-between px-5 sm:px-8 lg:px-14">
        <Link to="/home" className="group flex flex-col">
          <span className="text-[27px] font-black tracking-[0.17em] text-[#211B16] transition-colors group-hover:text-[#A17C50]">
            FERNWOOD<span className="text-[#A17C50]">.</span>
          </span>
          <span className="mt-[-2px] text-[9px] font-bold tracking-[0.3em] text-[#968A7D]">
            FURNITURE FOR MODERN LIVING
          </span>
        </Link>

        <nav className="hidden items-center gap-10 lg:flex">
          <NavLink to="/home" className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/products" className={navLinkClass}>
            Shop
          </NavLink>
        </nav>

        <div className="hidden items-center gap-5 md:flex">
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

          {/* Wishlist */}
          <button
            onClick={() => navigate("/wishlist")}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#39332D] transition hover:bg-[#EFE8DE] hover:text-[#A17C50]"
            aria-label="Wishlist"
            title="Wishlist"
          >
            <Heart size={21} strokeWidth={1.7} />
          </button>

          {/* Shopping Cart */}
          <button
            onClick={() => navigate("/cart")}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#39332D] transition hover:bg-[#EFE8DE] hover:text-[#A17C50]"
            aria-label="Shopping cart"
            title="Shopping cart"
          >
            <ShoppingBag size={21} strokeWidth={1.7} />
          </button>

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen((prev) => !prev)}
              className="flex items-center gap-2.5 rounded-full border border-[#E6DED3] bg-white py-1.5 pl-2 pr-4 transition hover:border-[#A17C50] hover:shadow-sm"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3EDE4] text-[#A17C50]">
                <UserRound size={18} strokeWidth={1.8} />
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
              <div className="absolute right-0 top-[54px] w-56 overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white shadow-xl shadow-[#211B16]/10">
                <div className="border-b border-[#EEE9E2] bg-[#FAF8F4] px-4 py-4">
                  <p className="truncate text-[13px] font-bold text-[#211B16]">
                    {user?.first_name} {user?.last_name}
                  </p>

                  <p className="mt-1 truncate text-[11px] text-[#968A7D]">
                    {user?.email}
                  </p>
                </div>

                <div className="p-2">
                  <Link
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="block rounded-xl px-3 py-3 text-[12px] font-medium text-[#5F554B] transition hover:bg-[#F8F5EF] hover:text-[#A17C50]"
                  >
                    My Profile
                  </Link>

                  <Link
                    to="/wishlist"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-3 text-[12px] font-medium text-[#5F554B] transition hover:bg-[#F8F5EF] hover:text-[#A17C50]"
                  >
                    <Heart size={15} />
                    My Wishlist
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-[12px] font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={15} />
                    Sign Out
                  </button>
                </div>
              </div>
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

            <button
              onClick={handleLogout}
              className="mt-3 flex items-center gap-2 border-t border-[#EAE5DE] px-4 pt-5 text-left text-[13px] font-semibold text-red-600"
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