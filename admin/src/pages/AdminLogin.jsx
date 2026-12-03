
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const AdminLogin = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(formData);

      const destination = location.state?.from?.pathname || "/";

      navigate(destination, { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F5EF] lg:grid lg:grid-cols-2">

      {/* BRAND PANEL */}

      <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#031008] p-10 text-white lg:flex xl:p-14">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-[#A17C50]/20" />
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-[#A17C50]/20" />
        <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-[#8B5E3C]/10 blur-3xl" />

        <Link
          to="/"
          className="relative z-10 inline-flex w-fit items-center gap-3"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#A17C50]/50 bg-[#8B5E3C]/20 text-lg font-bold text-[#D8C9B6]">
            F
          </span>

          <span className="text-2xl font-bold tracking-[0.2em]">
            FERNWOOD
          </span>
        </Link>

        <div className="relative z-10 max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#A17C50]/30 bg-[#8B5E3C]/15 px-4 py-2">
            <ShieldCheck size={15} className="text-[#C6A77B]" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D8C9B6]">
              Administration Portal
            </span>
          </div>

          <h1 className="text-5xl font-semibold leading-[1.15] tracking-tight xl:text-6xl">
            Manage your store.
            <span className="mt-2 block font-light text-[#C6A77B]">
              Shape the experience.
            </span>
          </h1>

          <p className="mt-7 max-w-md text-base leading-8 text-white/55">
            Welcome to the Fernwood administration workspace. Manage
            products, orders, inventory, customers, and everything
            that keeps your store running.
          </p>

          <div className="mt-10 grid max-w-md grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-xs font-medium text-white/45">
                Store management
              </p>
              <p className="mt-1 text-sm font-semibold text-[#D8C9B6]">
                Everything in one place
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-xs font-medium text-white/45">
                Secure access
              </p>
              <p className="mt-1 text-sm font-semibold text-[#D8C9B6]">
                Admin workspace
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/35">
          © {new Date().getFullYear()} Fernwood. All rights reserved.
        </p>
      </aside>

      {/* LOGIN PANEL */}

      <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
        <div className="w-full max-w-md">

          {/* MOBILE BRAND */}

          <div className="mb-12 lg:hidden">
            <Link
              to="/"
              className="inline-flex items-center gap-3"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#031008] text-lg font-bold text-[#D8C9B6]">
                F
              </span>

              <span className="text-xl font-bold tracking-[0.18em] text-[#031008]">
                FERNWOOD
              </span>
            </Link>
          </div>

          {/* HEADING */}

          <div className="mb-9">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8B5E3C]/10 text-[#8B5E3C]">
              <LockKeyhole size={25} strokeWidth={1.8} />
            </div>

            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#A17C50]">
              Admin Access
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-[#031008] sm:text-4xl">
              Welcome back
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#031008]/50">
              Sign in to access your Fernwood administration dashboard.
            </p>
          </div>

          {/* ERROR */}

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-xl border border-[#B94B43]/20 bg-[#B94B43]/5 p-4 text-sm text-[#B94B43]"
            >
              <AlertCircle size={19} className="mt-0.5 shrink-0" />

              <p className="leading-6">{error}</p>
            </div>
          )}

          {/* FORM */}

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* EMAIL */}

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#031008]"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A17C50]"
                />

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@example.com"
                  autoComplete="username"
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-[#D8C9B6] bg-white py-3.5 pl-12 pr-4 text-sm text-[#031008] outline-none transition placeholder:text-[#031008]/30 hover:border-[#A17C50]/70 focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
            </div>

            {/* PASSWORD */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-[#031008]"
                >
                  Password
                </label>
              </div>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A17C50]"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-[#D8C9B6] bg-white py-3.5 pl-12 pr-14 text-sm text-[#031008] outline-none transition placeholder:text-[#031008]/30 hover:border-[#A17C50]/70 focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10 disabled:cursor-not-allowed disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  disabled={loading}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#031008]/40 transition hover:text-[#8B5E3C] disabled:cursor-not-allowed"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* SUBMIT */}

            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#8B5E3C] px-5 py-4 text-sm font-bold text-white shadow-md shadow-[#8B5E3C]/15 transition duration-200 hover:bg-[#70482D] hover:shadow-lg hover:shadow-[#8B5E3C]/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in to Dashboard
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          {/* FOOTER */}

          <div className="mt-9 border-t border-[#D8C9B6]/70 pt-6">
            <p className="text-center text-sm text-[#031008]/50">
              Not an administrator?{" "}
              <Link
                to="/"
                className="font-semibold text-[#8B5E3C] transition hover:text-[#031008] hover:underline"
              >
                Back to store
              </Link>
            </p>

            <div className="mt-8 flex items-center justify-center gap-2 text-[11px] text-[#031008]/35">
              <ShieldCheck size={14} />
              <span>Fernwood Administration Portal</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLogin;