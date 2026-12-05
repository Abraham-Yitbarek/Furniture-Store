
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  Sparkles,
  ShieldCheck,
  Check,
} from "lucide-react";
import { registerUser } from "../services/authApi.js";

const inputClass =
  "w-full rounded-lg border border-[#E9E3DA] bg-[#FBFAF8] py-3 pl-11 pr-3 text-sm font-medium text-[#211B16] outline-none transition-all duration-300 placeholder:font-normal placeholder:text-[#B4AAA0] hover:border-[#CDBBA5] focus:border-[#A17C50] focus:bg-white focus:ring-2 focus:ring-[#A17C50]/10";

function Field({
  label,
  name,
  type = "text",
  icon: Icon,
  placeholder,
  autoComplete,
  rightElement,
  value,
  onChange,
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={name}
        className="mb-1.5 block text-xs font-bold tracking-wide text-[#39332D]"
      >
        {label}
      </label>

      <div className="relative">
        <Icon
          size={17}
          strokeWidth={1.8}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A99D90]"
        />

        <input
          id={name}
          name={name}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`${inputClass} ${rightElement ? "pr-10" : ""}`}
          required
        />

        {rightElement}
      </div>
    </div>
  );
}

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password.length < 6) {
      setError("Your password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Your passwords do not match. Please check again.");
      return;
    }

    try {
      setLoading(true);

      const response = await registerUser({
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      navigate("/login", {
        replace: true,
        state: {
          message:
            response.message ||
            "Your account has been created successfully. Please sign in.",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "We couldn't create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-dvh w-full bg-[#F5F1EA] px-3 py-2 sm:px-5 sm:py-3 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100dvh-1rem)] max-w-[1450px] flex-col">
        <header className="flex h-[68px] shrink-0 items-center px-2">
          <Link to="/" className="group flex flex-col">
            <span className="text-[27px] font-black tracking-[0.16em] text-[#211B16] transition-colors group-hover:text-[#A17C50]">
              FERNWOOD<span className="text-[#A17C50]">.</span>
            </span>
            <span className="mt-0.5 text-[9px] font-bold tracking-[0.3em] text-[#968A7D]">
              FURNITURE FOR MODERN LIVING
            </span>
          </Link>
        </header>

        <div className="grid min-h-[650px] flex-1 grid-cols-1 overflow-hidden rounded-2xl bg-white shadow-[0_20px_60px_rgba(46,34,20,0.10)] lg:min-h-0 lg:grid-cols-2 lg:rounded-[24px]">
          <section className="relative hidden min-h-0 overflow-hidden bg-[#29221B] lg:block">
            <img
              src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=90"
              alt="Elegant modern living room with carefully selected furniture"
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#171411]/95 via-[#171411]/25 to-[#171411]/10" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#171411]/25 to-transparent" />

            <div className="absolute left-7 top-7 flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-md">
              <Sparkles size={13} className="text-[#D7B58E]" />
              The art of comfortable living
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-7 xl:p-10">
              <span className="mb-3 block text-[10px] font-bold uppercase tracking-[0.25em] text-[#D7B58E]">
                Welcome to Fernwood
              </span>

              <h1 className="max-w-lg text-4xl font-semibold leading-[1.08] tracking-tight text-white xl:text-5xl">
                A beautiful home
                <br />
                starts with
                <br />
                <span className="font-serif font-normal italic text-[#D7B58E]">
                  thoughtful choices.
                </span>
              </h1>

              <p className="mt-3 max-w-sm text-sm leading-6 text-white/75">
                Discover furniture that brings comfort, character, and
                timeless elegance into every corner of your home.
              </p>

              <div className="mt-5 flex items-center gap-5 border-t border-white/20 pt-4">
                <div>
                  <p className="text-sm font-bold text-white">Timeless style</p>
                  <p className="mt-1 text-xs text-white/55">
                    Designed to inspire
                  </p>
                </div>

                <div className="h-7 w-px bg-white/20" />

                <div>
                  <p className="text-sm font-bold text-white">Everyday comfort</p>
                  <p className="mt-1 text-xs text-white/55">
                    Made for living
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="flex min-h-0 items-center justify-center overflow-y-auto px-3 py-6 sm:px-5 lg:px-6 xl:px-8">
            <div className="w-full max-w-[460px] shrink-0">
              <Link
                to="/"
                className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B8074] transition hover:text-[#A17C50]"
              >
                <ArrowLeft size={15} />
                Back to home
              </Link>

              <div className="mb-3">
                <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#F3EDE4] text-[#A17C50]">
                  <UserRound size={20} strokeWidth={1.7} />
                </div>

                <p className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-[#A17C50]">
                  Your journey begins here
                </p>

                <h2 className="mt-1 text-[32px] font-bold tracking-[-0.04em] text-[#211B16] sm:text-[36px]">
                  Create an account<span className="text-[#A17C50]">.</span>
                </h2>

                <p className="mt-1 text-xs leading-5 text-[#91867A]">
                  Join Fernwood and make your space feel more like you.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <Field
                    label="FIRST NAME"
                    name="first_name"
                    icon={UserRound}
                    placeholder="First name"
                    autoComplete="given-name"
                    value={formData.first_name}
                    onChange={handleChange}
                  />

                  <Field
                    label="LAST NAME"
                    name="last_name"
                    icon={UserRound}
                    placeholder="Last name"
                    autoComplete="family-name"
                    value={formData.last_name}
                    onChange={handleChange}
                  />
                </div>

                <Field
                  label="EMAIL ADDRESS"
                  name="email"
                  type="email"
                  icon={Mail}
                  placeholder="name@example.com"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                />

                <Field
                  label="PASSWORD"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  icon={LockKeyhole}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A99D90] transition hover:text-[#A17C50]"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  }
                />

                <Field
                  label="CONFIRM PASSWORD"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  icon={LockKeyhole}
                  placeholder="Enter your password again"
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A99D90] transition hover:text-[#A17C50]"
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  }
                />

                <div className="flex items-start gap-2 rounded-lg bg-[#F8F5EF] px-3 py-3">
                  <ShieldCheck
                    size={16}
                    className="mt-0.5 shrink-0 text-[#A17C50]"
                  />
                  <p className="text-xs leading-5 text-[#82776B]">
                    Your account information is protected. Your password is
                    securely hashed before it is stored.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-center gap-2 rounded-lg bg-[#211B16] px-5 py-3.5 text-sm font-bold tracking-wide text-white shadow-sm transition-all duration-300 hover:bg-[#A17C50] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Creating your account..." : "Create my account"}
                  {!loading && (
                    <ArrowRight
                      size={17}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  )}
                </button>
              </form>

              <div className="mt-4 text-center">
                <p className="text-xs text-[#91867A]">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="font-bold text-[#A17C50] transition hover:text-[#211B16]"
                  >
                    Sign in instead
                  </Link>
                </p>
              </div>

              <div className="mt-4 flex items-center justify-center gap-2 border-t border-[#EEE9E2] pt-3">
                <Check size={14} className="text-[#A17C50]" />
                <span className="text-xs font-medium tracking-wide text-[#A1988E]">
                  A better living experience starts here
                </span>
              </div>
            </div>
          </section>
        </div>

        <footer className="flex h-8 shrink-0 items-center justify-between px-1">
          <p className="text-[9px] font-medium tracking-wide text-[#A1988E]">
            © {new Date().getFullYear()} FERNWOOD FURNITURE
          </p>
          <p className="text-[9px] tracking-wide text-[#A1988E]">
            FURNITURE FOR MODERN LIVING
          </p>
        </footer>
      </div>
    </main>
  );
}

export default Register;