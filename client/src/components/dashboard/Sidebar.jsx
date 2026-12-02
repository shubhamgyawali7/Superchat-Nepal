"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/context/ThemeContext";
import { motion, AnimatePresence } from "motion/react";
import Icon from "@/components/common/Icon";
import {
  Home01Icon,
  Invoice01Icon,
  PaintBoardIcon,
  Tv01Icon,
  Radio01Icon,
  Logout01Icon,
  Menu01Icon,
  Cancel01Icon,
  Shield01Icon,
  Sun01Icon,
  Moon02Icon,
} from "@hugeicons/core-free-icons";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: Home01Icon },
  { name: "Donations & Superchats", path: "/dashboard/history", icon: Invoice01Icon, badge: true },
  { name: "Page Customization", path: "/dashboard/customize", icon: PaintBoardIcon },
  { name: "Alerts & OBS Settings", path: "/dashboard/settings", icon: Tv01Icon },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      window.location.href = "/login";
    }
  };

  return (
    <>
      {/* Mobile Top Header with Hamburger */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 h-14 bg-white/95 dark:bg-[#11131A]/95 backdrop-blur-md border-b border-[#E5EAF1] dark:border-[#222736] flex items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Superchat Nepal" className="w-7 h-7 object-contain" />
          <span className="font-heading font-extrabold text-sm tracking-tight text-[#1D1D20] dark:text-[#F4F5F8]">
            Superchat<span className="text-[#FF4D0A]">.np</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl text-[#777B87] hover:text-[#1D1D20] dark:hover:text-white bg-slate-100 dark:bg-[#1A1E2B] transition-colors cursor-pointer"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            <Icon icon={theme === "dark" ? Sun01Icon : Moon02Icon} size={18} />
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-xl text-[#777B87] hover:text-[#1D1D20] dark:hover:text-white bg-slate-100 dark:bg-[#1A1E2B] transition-colors cursor-pointer"
            aria-label="Toggle Navigation"
            aria-expanded={isOpen}
            aria-controls="dashboard-navigation-drawer"
          >
            <Icon icon={isOpen ? Cancel01Icon : Menu01Icon} size={18} />
          </button>
        </div>
      </div>

      {/* Sidebar Desktop Dock / Mobile Drawer */}
      <aside
        id="dashboard-navigation-drawer"
        className={`fixed md:sticky top-0 left-0 z-50 md:z-30 w-64 md:w-20 h-screen bg-white dark:bg-[#11131A] border-r border-[#E5EAF1] dark:border-[#222736] flex flex-col justify-between py-6 px-3 select-none transition-transform duration-200 ease-in-out ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          }`}
      >
        {/* Top: Logo & Main Navigation */}
        <div className="flex flex-col items-center space-y-6 w-full">
          {/* Logo Squircle */}
          <Link
            href="/"
            className="w-full md:w-11 h-11 rounded-xl bg-orange-50 dark:bg-orange-500/10 border border-orange-200/80 dark:border-orange-500/20 flex items-center px-3 md:px-0 md:justify-center gap-3 transition-all hover:scale-[1.02] md:hover:scale-105 group relative"
            aria-label="Superchat Nepal Home"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Logo"
              className="w-6 h-6 md:w-7 md:h-7 object-contain filter drop-shadow-sm shrink-0"
            />
            <span className="md:hidden font-heading font-extrabold text-sm tracking-tight text-[#1D1D20] dark:text-[#F4F5F8]">
              Superchat<span className="text-[#FF4D0A]">.np</span>
            </span>
            {/* Tooltip */}
            <span className="hidden md:block absolute left-[calc(100%+14px)] bg-zinc-900 text-white dark:bg-zinc-800 text-xs font-semibold px-2.5 py-1 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-md">
              Superchat Nepal
            </span>
          </Link>

          <div className="w-full md:w-8 h-[1px] bg-[#E5EAF1] dark:bg-[#222736]" />

          {/* Navigation Items */}
          <nav className="flex flex-col items-center space-y-2.5 w-full">
            {menuItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`relative w-full md:w-11 h-11 px-3 md:px-0 rounded-xl flex items-center md:justify-center gap-3 transition-all group ${isActive
                    ? "bg-orange-50 dark:bg-orange-500/15 text-[#FF4D0A] border border-orange-200/80 dark:border-orange-500/30 shadow-xs font-bold"
                    : "text-[#777B87] dark:text-[#949AA8] hover:text-[#1D1D20] dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-[#181C28]"
                    }`}
                  aria-label={item.name}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon icon={item.icon} size={20} className="shrink-0" />
                  <span className="md:hidden text-xs font-semibold whitespace-nowrap truncate">
                    {item.name}
                  </span>

                  {/* Active Indicator Pip */}
                  {isActive && (
                    <span className="hidden md:block absolute -left-3 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-[#FF4D0A]" />
                  )}

                  {/* Notification Dot */}
                  {item.badge && !isActive && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#11131A]" />
                  )}

                  {/* Hover Tooltip (desktop only) */}
                  <span className="hidden md:block absolute left-[calc(100%+14px)] bg-zinc-900 text-white dark:bg-zinc-800 text-xs font-semibold px-2.5 py-1 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-md">
                    {item.name}
                  </span>
                </Link>
              );
            })}

            {/* Switch to Superadmin Portal */}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setIsOpen(false)}
                className="relative w-full md:w-11 h-11 px-3 md:px-0 rounded-xl flex items-center md:justify-center gap-3 transition-all text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-500/15 hover:bg-violet-100 dark:hover:bg-violet-500/25 border border-violet-200/80 dark:border-violet-500/30 group font-bold shadow-2xs"
                aria-label="Superadmin Portal"
              >
                <Icon icon={Shield01Icon} size={20} className="shrink-0" />
                <span className="md:hidden text-xs font-semibold whitespace-nowrap truncate">
                  Superadmin Portal
                </span>
                <span className="hidden md:block absolute left-[calc(100%+14px)] bg-zinc-900 text-white dark:bg-zinc-800 text-xs font-semibold px-2.5 py-1 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-md">
                  Superadmin Portal
                </span>
              </Link>
            )}
          </nav>
        </div>

        {/* Bottom Section: Mobile vs Desktop */}
        <div className="w-full">
          {/* Mobile Profile & Logout Bar */}
          <div className="md:hidden w-full pt-4 border-t border-[#E5EAF1] dark:border-[#222736] space-y-3 pb-2">
            <div className="flex items-center gap-3 px-1">
              <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#1A1E2B] border border-[#E5EAF1] dark:border-[#222736] text-[#1D1D20] dark:text-[#F4F5F8] font-bold text-xs flex items-center justify-center shrink-0">
                {user?.username ? user.username.charAt(0).toUpperCase() : "S"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#1D1D20] dark:text-[#F4F5F8] truncate">
                  {user?.username || "Streamer"}
                </p>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  OBS Ready
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-2.5 px-3 rounded-xl text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 text-xs font-semibold flex items-center justify-center gap-2 border border-red-200/60 dark:border-red-500/20 transition-colors cursor-pointer"
            >
              <Icon icon={Logout01Icon} size={15} />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Desktop Dock Bottom: Theme, OBS Link, Profile & Logout */}
          <div className="hidden md:flex flex-col items-center space-y-3 w-full pb-4">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-10 h-10 rounded-xl text-[#777B87] dark:text-[#949AA8] hover:text-[#1D1D20] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#181C28] border border-transparent hover:border-[#E5EAF1] dark:hover:border-[#222736] flex items-center justify-center transition-colors group relative cursor-pointer"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              <Icon icon={theme === "dark" ? Sun01Icon : Moon02Icon} size={18} />
              <span className="absolute left-[calc(100%+14px)] bg-zinc-900 text-white dark:bg-zinc-800 text-xs font-semibold px-2.5 py-1 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-md">
                {theme === "dark" ? "Light Mode" : "Dark Mode"}
              </span>
            </button>

            <Link
              href="/dashboard/settings"
              className="flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group relative"
              aria-label="OBS Alert Settings"
            >
              <Icon icon={Radio01Icon} size={17} />
              <span className="absolute left-[calc(100%+14px)] bg-zinc-900 text-white dark:bg-zinc-800 text-xs font-semibold px-2.5 py-1 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-md">
                OBS Alert Settings
              </span>
            </Link>

            {/* User Avatar */}
            <div className="relative group cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#1A1E2B] border border-[#E5EAF1] dark:border-[#222736] text-[#1D1D20] dark:text-[#F4F5F8] font-bold text-xs flex items-center justify-center transition-colors group-hover:border-orange-300 dark:group-hover:border-orange-500/40">
                {user?.username ? user.username.charAt(0).toUpperCase() : "S"}
              </div>
              {/* Tooltip */}
              <span className="absolute left-[calc(100%+14px)] bg-zinc-900 text-white dark:bg-zinc-800 text-xs font-semibold px-2.5 py-1 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-md">
                @{user?.username || "Streamer"}
              </span>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="w-10 h-10 rounded-xl text-[#777B87] dark:text-[#949AA8] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 border border-transparent hover:border-red-200/60 dark:hover:border-red-500/20 flex items-center justify-center transition-colors group relative cursor-pointer"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <Icon icon={Logout01Icon} size={18} />
              <span className="absolute left-[calc(100%+14px)] bg-zinc-900 text-white dark:bg-zinc-800 text-xs font-semibold px-2.5 py-1 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-md">
                Sign Out
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 md:hidden"
          />
        )}
      </AnimatePresence>
    </>
  );
}
