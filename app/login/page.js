
"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const verified = params.get("verified");

    if (verified === "success") {
      setSuccess("Email verified successfully! You can now log in.");
      window.history.replaceState({}, "", "/login");
    }

    if (verified === "failed") {
      setError("Verification link is invalid or expired.");
      window.history.replaceState({}, "", "/login");
    }
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const email = form.email.trim().toLowerCase();

      if (isSignUp) {
        const res = await fetch("/api/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name,
            email,
            password: form.password,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Sign up failed.");
          return;
        }

        setIsSignUp(false);
        setShowPassword(false);

        setForm((prev) => ({
          ...prev,
          email,
          password: "",
        }));

        setSuccess(
          "Account created! Please check your email and verify your account before login."
        );

        return;
      }

      const result = await signIn("credentials", {
        email,
        password: form.password,
        redirect: false,
      });

      if (result?.error) {
        setError(
          "Login failed. Check your password or verify your email. If your email is not verified, check your inbox for a verification link."
        );
        return;
      }

      router.push("/profile");
      router.refresh();
    } catch (err) {
      console.error("Authentication error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#07090d] text-white px-4 pt-24 pb-12">
      <div className="w-full max-w-md rounded-2xl border border-[#f4c44e]/40 bg-[#0c0e13] p-6 sm:p-8 shadow-2xl space-y-6">

        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-bold text-white">
            {isSignUp ? "Create Account" : "Welcome Back"}
          </h1>

          <p className="text-xs text-zinc-400">
            {isSignUp
              ? "Create your Trading Sides account"
              : "Sign in to access your Trading Sides account"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {isSignUp && (
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Your full name"
                className="w-full rounded-lg border border-white/10 bg-[#12141a] px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#f4c44e]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="you@gmail.com"
              className="w-full rounded-lg border border-white/10 bg-[#12141a] px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#f4c44e]"
            />
          </div>

          {/* PASSWORD WITH SHOW / HIDE */}
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full rounded-lg border border-white/10 bg-[#12141a] px-4 py-2.5 pr-12 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#f4c44e]"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#f4c44e] transition cursor-pointer"
              >
                {showPassword ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                    <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 9 4.5 10 7-0.4 1-1.3 2.3-2.7 3.5" />
                    <path d="M6.2 6.2C3.9 7.6 2.5 10 2 12c1 2.5 5 7 10 7 1.2 0 2.3-.2 3.3-.7" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-lg border border-green-500/30 bg-green-500/10 px-3 py-2 text-xs text-green-400">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#f4c44e] py-2.5 text-sm font-semibold text-[#101114] hover:bg-[#ffd363] transition disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? "Please wait..."
              : isSignUp
              ? "Sign Up"
              : "Login"}
          </button>
        </form>

        <div className="relative flex items-center justify-center">
          <span className="border-t border-white/10 w-full" />

          <span className="bg-[#0c0e13] px-3 text-[11px] uppercase text-zinc-500">
            or
          </span>

          <span className="border-t border-white/10 w-full" />
        </div>

        <button
          type="button"
          onClick={() => signIn("google", { callbackUrl: "/profile" })}
          className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-white/15 bg-[#12141a] py-2.5 text-sm font-medium text-white hover:border-[#f4c44e]/60 transition cursor-pointer"
        >
          <span>Continue with Google</span>
        </button>

        <p className="text-center text-xs text-zinc-400">
          {isSignUp
            ? "Already have an account?"
            : "Don't have an account?"}{" "}

          <button
            type="button"
            onClick={() => {
              setIsSignUp((prev) => !prev);
              setError("");
              setSuccess("");
              setShowPassword(false);
            }}
            className="font-semibold text-[#f4c44e] hover:underline cursor-pointer"
          >
            {isSignUp ? "Login" : "Sign Up"}
          </button>
        </p>

      </div>
    </div>
  );
}
