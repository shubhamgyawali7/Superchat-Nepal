"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import Icon from "@/components/common/Icon";
import { Alert01Icon, CheckmarkCircle01Icon } from "@hugeicons/core-free-icons";

export default function RegisterPage() {
  const { register, error: authError } = useAuth();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const data = new FormData(e.currentTarget);
    const username = (data.get("username") || formData.username || "").toString().toLowerCase().trim();
    const email = (data.get("email") || formData.email || "").toString().trim();
    const password = (data.get("password") || formData.password || "").toString();
    const confirmPassword = (data.get("confirmPassword") || formData.confirmPassword || "").toString();

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);
    const result = await register(email, password, username);

    if (result.success) {
      setSuccess(result.message || "Registration successful! You can now log in.");
    } else {
      setError(result.error || "Registration failed");
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F1] dark:bg-[#0B0D13] text-[#1D1D20] dark:text-[#F4F5F8] flex items-center justify-center px-4 py-12 relative">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 mb-8 justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Superchat Nepal"
            className="w-9 h-9 rounded-xl object-contain bg-white border border-[#E5EAF1] dark:border-[#222736] p-1"
          />
          <span className="text-lg font-heading font-extrabold tracking-tight">
            Superchat <span className="text-[#FF4D0A]">Nepal</span>
          </span>
        </Link>

        {/* Card */}
        <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="mb-6 text-center sm:text-left">
            <h1 className="text-2xl font-heading font-extrabold tracking-tight text-[#1D1D20] dark:text-[#F4F5F8] mb-1.5">
              Join as a Streamer
            </h1>
            <p className="text-xs sm:text-sm text-[#777B87] dark:text-[#949AA8]">
              Start accepting eSewa &amp; Khalti donations with live OBS alerts.
            </p>
          </div>

          {(error || authError) && (
            <div className="mb-5 p-3.5 bg-red-50 dark:bg-red-500/10 border border-red-200/80 dark:border-red-500/20 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-2">
              <Icon icon={Alert01Icon} size={16} />
              <span>{error || authError}</span>
            </div>
          )}

          {success && (
            <div className="mb-5 p-3.5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/20 rounded-xl text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
              <Icon icon={CheckmarkCircle01Icon} size={16} />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="register-username" className="block text-xs font-semibold uppercase tracking-wider text-[#777B87] dark:text-[#949AA8] mb-1.5">
                Streamer Username
              </label>
              <input
                id="register-username"
                type="text"
                name="username"
                required
                className="w-full bg-slate-50 dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736] focus:border-[#FF4D0A] rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#1D1D20] dark:text-[#F4F5F8] placeholder-[#777B87] outline-none transition-colors"
                placeholder="e.g. gamer_nepal"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="register-email" className="block text-xs font-semibold uppercase tracking-wider text-[#777B87] dark:text-[#949AA8] mb-1.5">
                Email Address
              </label>
              <input
                id="register-email"
                type="email"
                name="email"
                autoComplete="email"
                required
                className="w-full bg-slate-50 dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736] focus:border-[#FF4D0A] rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#1D1D20] dark:text-[#F4F5F8] placeholder-[#777B87] outline-none transition-colors"
                placeholder="streamer@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="register-password" className="block text-xs font-semibold uppercase tracking-wider text-[#777B87] dark:text-[#949AA8] mb-1.5">
                Password
              </label>
              <input
                id="register-password"
                type="password"
                name="password"
                autoComplete="new-password"
                required
                className="w-full bg-slate-50 dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736] focus:border-[#FF4D0A] rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#1D1D20] dark:text-[#F4F5F8] placeholder-[#777B87] outline-none transition-colors"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="register-confirm-password" className="block text-xs font-semibold uppercase tracking-wider text-[#777B87] dark:text-[#949AA8] mb-1.5">
                Confirm Password
              </label>
              <input
                id="register-confirm-password"
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                required
                className="w-full bg-slate-50 dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736] focus:border-[#FF4D0A] rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#1D1D20] dark:text-[#F4F5F8] placeholder-[#777B87] outline-none transition-colors"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#FF4D0A] hover:bg-[#E04307] active:scale-98 text-white py-3 rounded-xl text-xs font-semibold transition-all shadow-xs disabled:opacity-50 mt-2 cursor-pointer"
            >
              {isLoading ? "Creating Account..." : "Register Streamer Account"}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E5EAF1] dark:border-[#222736] text-center">
            <p className="text-xs text-[#777B87] dark:text-[#949AA8]">
              Already have an account?{" "}
              <Link href="/login" className="text-[#FF4D0A] font-semibold hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
