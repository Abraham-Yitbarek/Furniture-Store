
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  ArrowUpRight,
  MoveUpRight,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { FaInstagram, FaFacebookF } from "react-icons/fa";

function Footer() {
  const { user } = useAuth();
  const isAuthenticated = !!user;

  const guestColumns = [
    {
      title: "Discover",
      links: [
        { label: "Explore Categories", href: "/#categories", isAnchor: true },
        { label: "Featured Furniture", href: "/#featured", isAnchor: true },
        { label: "About Fernwood", href: "/#about", isAnchor: true },
      ],
    },
    {
      title: "Get in touch",
      links: [{ label: "Contact Us", href: "/contact" }],
    },
    {
      title: "Your Account",
      links: [
        { label: "Sign In", href: "/login" },
        { label: "Create Account", href: "/register" },
      ],
    },
  ];

  const customerColumns = [
    {
      title: "Explore",
      links: [
        { label: "Shop Furniture", href: "/products" },
        { label: "My Wishlist", href: "/wishlist" },
        { label: "Shopping Cart", href: "/cart" },
      ],
    },
    {
      title: "Your Account",
      links: [
        { label: "My Profile", href: "/profile" },
        { label: "My Orders", href: "/orders" },
      ],
    },
    {
      title: "Support",
      links: [{ label: "Contact Us", href: "/contact" }],
    },
  ];

  const columns = isAuthenticated ? customerColumns : guestColumns;

  return (
    <footer className="relative overflow-hidden bg-[#211B16] text-white">

      {/* BACKGROUND DECORATION */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full border border-white/[0.04]" />
      <div className="pointer-events-none absolute -right-20 -top-20 h-[350px] w-[350px] rounded-full border border-white/[0.04]" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-80 w-80 rounded-full bg-[#A17C50]/[0.05] blur-3xl" />

      <div className="relative mx-auto max-w-[1500px] px-6 sm:px-10 lg:px-16">

        {/* TOP EDITORIAL SECTION */}
        <div className="relative border-b border-white/10 py-20 sm:py-24 lg:py-28">

          <div className="pointer-events-none absolute right-0 top-8 hidden select-none font-serif text-[240px] font-bold leading-none tracking-tighter text-white/[0.025] xl:block">
            F.
          </div>

          <div className="relative z-10">

            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-10 bg-[#A17C50]" />
              <Sparkles size={14} className="text-[#C49A6C]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#C49A6C]">
                The Fernwood experience
              </span>
            </div>

            <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">

              <div>
                <h2 className="max-w-4xl text-5xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl lg:text-7xl xl:text-8xl">
                  Make room for
                  <br />
                  <span className="font-serif font-normal italic text-[#C49A6C]">
                    beautiful living.
                  </span>
                </h2>

                <p className="mt-7 max-w-lg text-sm leading-8 text-[#AAA198] sm:text-base">
                  Thoughtfully selected furniture, timeless design, and
                  everyday comfort. Discover pieces that make your space
                  feel like home.
                </p>
              </div>

              {isAuthenticated ? (
                <Link
                  to="/products"
                  className="group inline-flex w-fit shrink-0 items-center gap-5 border border-white/20 px-6 py-4 text-xs font-bold uppercase tracking-[0.13em] transition duration-300 hover:border-[#A17C50] hover:bg-[#A17C50]"
                >
                  Continue shopping
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition duration-300 group-hover:rotate-45 group-hover:bg-white/20">
                    <ArrowUpRight size={18} />
                  </span>
                </Link>
              ) : (
                <a
                  href="/#featured"
                  className="group inline-flex w-fit shrink-0 items-center gap-5 border border-white/20 px-6 py-4 text-xs font-bold uppercase tracking-[0.13em] transition duration-300 hover:border-[#A17C50] hover:bg-[#A17C50]"
                >
                  Discover Fernwood
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition duration-300 group-hover:rotate-45 group-hover:bg-white/20">
                    <ArrowUpRight size={18} />
                  </span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* MAIN FOOTER CONTENT */}
        <div className="grid gap-14 border-b border-white/10 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10 lg:py-20">

          {/* BRAND INFORMATION */}
          <div className="lg:col-span-5">

            <Link
              to={isAuthenticated ? "/home" : "/"}
              className="group inline-flex items-center"
            >
              <span className="text-3xl font-extrabold tracking-[0.16em] transition duration-300 group-hover:text-[#C49A6C]">
                FERNWOOD<span className="text-[#C49A6C]">.</span>
              </span>
            </Link>

            <p className="mt-6 max-w-sm text-sm leading-8 text-[#AAA198]">
              Furniture for modern living. Thoughtfully designed pieces
              that bring comfort, character, and timeless beauty into
              your home.
            </p>

            <div className="mt-8">
              <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-[#C49A6C]">
                Follow our journey
              </p>

              <div className="flex gap-3">
                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-[#D0C9C0] transition duration-300 hover:-translate-y-1 hover:border-[#A17C50] hover:bg-[#A17C50] hover:text-white"
                >
                  <FaInstagram size={18} />
                </a>

                <a
                  href="https://www.facebook.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-[#D0C9C0] transition duration-300 hover:-translate-y-1 hover:border-[#A17C50] hover:bg-[#A17C50] hover:text-white"
                >
                  <FaFacebookF size={16} />
                </a>
              </div>
            </div>
          </div>

          {/* NAVIGATION COLUMNS */}
          {columns.map((column, index) => (
            <div
              key={column.title}
              className="lg:col-span-2"
            >
              <div className="mb-7 flex items-center gap-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C49A6C]">
                  {column.title}
                </span>
                <span className="h-px flex-1 bg-white/10" />
              </div>

              <div className="flex flex-col gap-5">
                {column.links.map((link) =>
                  link.isAnchor ? (
                    <a
                      key={link.label}
                      href={link.href}
                      className="group flex w-fit items-center gap-2 text-sm text-[#C8C0B6] transition duration-300 hover:translate-x-1 hover:text-white"
                    >
                      {link.label}
                      <ArrowUpRight
                        size={13}
                        className="opacity-0 transition duration-300 group-hover:opacity-100"
                      />
                    </a>
                  ) : (
                    <Link
                      key={link.label}
                      to={link.href}
                      className="group flex w-fit items-center gap-2 text-sm text-[#C8C0B6] transition duration-300 hover:translate-x-1 hover:text-white"
                    >
                      {link.label}
                      <ArrowUpRight
                        size={13}
                        className="opacity-0 transition duration-300 group-hover:opacity-100"
                      />
                    </Link>
                  )
                )}
              </div>
            </div>
          ))}
        </div>

        {/* BOTTOM BAR */}
        <div className="flex flex-col justify-between gap-6 py-8 sm:flex-row sm:items-center">

          <div>
            <p className="text-xs tracking-wide text-[#817970]">
              © {new Date().getFullYear()} Fernwood Furniture.
              All rights reserved.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group flex w-fit items-center gap-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#C8C0B6] transition duration-300 hover:text-[#C49A6C]"
          >
            Back to top

            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 transition duration-300 group-hover:-translate-y-1 group-hover:border-[#A17C50] group-hover:bg-[#A17C50] group-hover:text-white">
              <MoveUpRight size={15} />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;