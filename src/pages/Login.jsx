import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { LockKeyhole, Mail } from "lucide-react";

export default function Login() {
  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      const result = await signIn(email.trim(), password);

      if (result.error) {
        setError(result.error);
        return;
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-[#042352]">
      {/* Background Logo Watermark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <img
          src="/LOWER-KATIPUNAN-LOGO.webp"
          alt=""
          aria-hidden="true"
          className="h-[400px] w-[400px] max-w-none object-contain opacity-[0.045] blur-[0.5px] sm:h-[550px] sm:w-[550px] lg:h-[750px] lg:w-[750px]"
        />
      </div>

      {/* Background Overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#042352]/30 via-transparent to-[#02152F]/50" />

      {/* Main Content */}
      <main className="relative z-10 flex min-h-0 flex-1 items-center justify-center overflow-hidden px-4 py-3">
        <div className="w-full max-w-md">
          {/* Logo and Branding */}
          <div className="mb-4 flex flex-col items-center text-center">
            <img
              src="/LOWER-KATIPUNAN-LOGO.webp"
              alt="Barangay Lower Katipunan Logo"
              className="mb-2 h-50 w-50 object-contain drop-shadow-xl sm:h-50 sm:w-50"
            />
            <h1 className="whitespace-nowrap text-xl font-bold tracking-wide text-white sm:text-4xl lg:text-5xl text-yellow-500">
              LOWER KATIPUNAN - PEIMS
            </h1>

            <p className="mt-1 text-xs text-blue-200 sm:text-sm">
              Property and Equipment Inventory Management System
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                Administrator Login
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Sign in to your account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Address */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    autoComplete="username"
                    required
                    disabled={isSubmitting}
                    className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-[#042352] focus:ring-1 focus:ring-[#042352] disabled:bg-slate-100"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    disabled={isSubmitting}
                    className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-[#042352] focus:ring-1 focus:ring-[#042352] disabled:bg-slate-100"
                  />
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div
                  role="alert"
                  className="border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {/* Sign In Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#042352] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#06336F] focus:outline-none focus:ring-2 focus:ring-[#042352] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </div>

          {/* Footer */}
          <p className="mt-4 text-center text-xs text-blue-200/80">
            © {new Date().getFullYear()} Barangay Lower Katipunan · PEIMS
          </p>
        </div>
      </main>
    </div>
  );
}
