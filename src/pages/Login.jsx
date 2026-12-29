import { useState } from "react";
import { useAuth } from "../hooks/useAuth";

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

      // Protected routing will handle the redirect
      // after authentication and profile verification.
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md">

        {/* System Branding */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center bg-blue-950 text-white">
            <span className="text-2xl font-bold">P</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            LOWER KATIPUNAN - PEIMS
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Property and Equipment Inventory Management System
          </p>
        </div>

        {/* Login Form */}
        <div className="border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Administrator Login
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Sign in to access the management system.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                autoComplete="username"
                required
                disabled={isSubmitting}
                className="w-full border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-900 focus:ring-1 focus:ring-blue-900 disabled:bg-slate-100"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                disabled={isSubmitting}
                className="w-full border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-900 focus:ring-1 focus:ring-blue-900 disabled:bg-slate-100"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Signing in..." : "Sign In"}
            </button>

          </form>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-slate-500">
          LOWER KATIPUNAN - PEIMS · Administrator Access Only
        </p>

      </div>
    </div>
  );
}
