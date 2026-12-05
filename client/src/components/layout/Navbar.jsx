
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#EAE5DE]/80 bg-[#F8F5EF]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
        <Link to="/" className="group flex flex-col">
          <span className="text-2xl font-extrabold tracking-[0.18em] text-[#171411] transition-colors duration-300 group-hover:text-[#A17C50] sm:text-[27px]">
            FERNWOOD<span className="text-[#A17C50]">.</span>
          </span>

          <span className="mt-1 text-[9px] font-semibold tracking-[0.25em] text-[#8A8075]">
            FURNITURE FOR MODERN LIVING
          </span>
        </Link>

        <nav className="flex items-center gap-5 sm:gap-9">
          <Link
            to="/login"
            className="relative text-sm font-semibold text-[#514A42] transition-colors duration-300 hover:text-[#A17C50] after:absolute after:-bottom-2 after:left-0 after:h-px after:w-0 after:bg-[#A17C50] after:transition-all after:duration-300 hover:after:w-full"
          >
            Sign In
          </Link>

          <Link
            to="/register"
            className="group inline-flex items-center gap-3 rounded-full bg-[#171411] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#A17C50] hover:shadow-lg hover:shadow-[#A17C50]/20 sm:px-7"
          >
            Create Account
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 transition-transform duration-300 group-hover:rotate-45">
              <ArrowUpRight size={15} />
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;