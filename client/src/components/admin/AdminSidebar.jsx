"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { motion, AnimatePresence } from "motion/react";
import Icon from "@/components/common/Icon";
import {
  Shield01Icon,
  Home01Icon,
  UserGroupIcon,
  Invoice01Icon,
  Wallet01Icon,
  Tv01Icon,
  Logout01Icon,
  Menu01Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";

const adminNavItems = [
  {
    name: "Platform Overview",
    tab: "overview",
    href: "/admin?tab=overview",
    icon: Home01Icon,
  },
  {
    name: "Creator Collections",
    tab: "creators",
    href: "/admin?tab=creators",
    icon: UserGroupIcon,
  },
  {
    name: "Master Ledger",
    tab: "ledger",
    href: "/admin?tab=ledger",
    icon: Invoice01Icon,
  },
  {
    name: "Gateway Analytics",
    tab: "gateways",
    href: "/admin?tab=gateways",
    icon: Wallet01Icon,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const currentTab = adminNavItems.some((item) => item.tab === requestedTab)
    ? requestedTab
    : "overview";
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      window.location.href = "/login";
    }
  };

  // Close drawer on path or tab change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname, currentTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <>
      {/* Mobile Top Header with Hamburger */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 h-14 bg-white/95 dark:bg-[#11131A]/95 backdrop-blur-md border-b border-[#E5EAF1] dark:border-[#222736] flex items-center justify-between px-4">
        <Link href="/admin" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-violet-600 text-white flex items-center justify-center shadow-xs">
            <Icon icon={Shield01Icon} size={15} />
          </div>
          <div>
            <span className="font-heading font-extrabold text-sm tracking-tight text-[#1D1D20] dark:text-[#F4F5F8]">
              Superchat<span className="text-violet-600">.admin</span>
            </span>
          </div>
        </Link>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-xl text-[#777B87] hover:text-[#1D1D20] dark:hover:text-white bg-slate-100 dark:bg-[#1A1E2B] transition-colors"
          aria-label="Toggle Admin Navigation"
          aria-expanded={isOpen}
          aria-controls="admin-navigation-drawer"
        >
          <Icon icon={isOpen ? Cancel01Icon : Menu01Icon} size={18} />
        </button>
      </div>

      {/* Admin Sidebar Desktop Dock / Mobile Drawer */}
      <aside
        id="admin-navigation-drawer"
        className={`fixed md:sticky top-0 left-0 z-50 md:z-30 w-64 md:w-20 h-screen bg-white dark:bg-[#11131A] border-r border-[#E5EAF1] dark:border-[#222736] flex flex-col justify-between py-6 px-3 select-none transition-transform duration-200 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Top Section: Admin Logo & Navigation */}
        <div className="flex flex-col items-center space-y-6 w-full">
          {/* Superadmin Logo Squircle */}
          <Link
            href="/admin"
            className="w-full md:w-11 h-11 rounded-xl bg-violet-50 dark:bg-violet-500/15 border border-violet-200/80 dark:border-violet-500/30 flex items-center px-3 md:px-0 md:justify-center gap-3 transition-all hover:scale-[1.02] md:hover:scale-105 group relative"
            aria-label="Superadmin Portal"
          >
            <div className="w-6 h-6 md:w-7 md:h-7 rounded-lg bg-violet-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Icon icon={Shield01Icon} size={16} />
            </div>
            <div className="md:hidden min-w-0">
              <p className="font-heading font-extrabold text-sm tracking-tight text-[#1D1D20] dark:text-[#F4F5F8] truncate">
                Superchat<span className="text-violet-600">.admin</span>
              </p>
              <p className="text-[10px] text-violet-600 dark:text-violet-400 font-bold uppercase tracking-wider">
                Superadmin
              </p>
            </div>
            {/* Tooltip */}
            <span className="hidden md:block absolute left-[calc(100%+14px)] bg-zinc-900 text-white dark:bg-zinc-800 text-xs font-semibold px-2.5 py-1 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-md">
              Superadmin Portal
            </span>
          </Link>

          <div className="w-full md:w-8 h-[1px] bg-[#E5EAF1] dark:bg-[#222736]" />

          {/* Admin Navigation Items */}
          <nav className="flex flex-col items-center space-y-2.5 w-full">
            {adminNavItems.map((item) => {
              const isActive = pathname.startsWith("/admin") && currentTab === item.tab;
              return (
                <Link
                  key={item.tab}
                  href={item.href}
                  className={`relative w-full md:w-11 h-11 px-3 md:px-0 rounded-xl flex items-center md:justify-center gap-3 transition-all group ${
                    isActive
                      ? "bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400 border border-violet-200/80 dark:border-violet-500/30 shadow-xs font-bold"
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
                    <span className="hidden md:block absolute -left-3 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-violet-600" />
                  )}

                  {/* Hover Tooltip (desktop only) */}
                  <span className="hidden md:block absolute left-[calc(100%+14px)] bg-zinc-900 text-white dark:bg-zinc-800 text-xs font-semibold px-2.5 py-1 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-md">
                    {item.name}
                  </span>
                </Link>
              );
            })}

            {/* Separator */}
            <div className="w-full md:w-8 h-[1px] bg-[#E5EAF1] dark:bg-[#222736] my-1" />

            {/* Switch to Streamer Mode */}
            <Link
              href="/dashboard"
              className="relative w-full md:w-11 h-11 px-3 md:px-0 rounded-xl flex items-center md:justify-center gap-3 text-[#777B87] dark:text-[#949AA8] hover:text-[#FF4D0A] dark:hover:text-[#FF4D0A] hover:bg-orange-50 dark:hover:bg-orange-500/10 transition-all group"
              aria-label="Streamer Dashboard Mode"
            >
              <Icon icon={Tv01Icon} size={20} className="shrink-0" />
              <span className="md:hidden text-xs font-semibold whitespace-nowrap truncate">
                Streamer View
              </span>
              <span className="hidden md:block absolute left-[calc(100%+14px)] bg-zinc-900 text-white dark:bg-zinc-800 text-xs font-semibold px-2.5 py-1 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-md">
                Switch to Streamer Mode
              </span>
            </Link>
          </nav>
        </div>

        {/* Bottom Section: Admin Profile & Logout */}
        <div className="w-full">
          {/* Mobile Profile & Logout Bar */}
          <div className="md:hidden w-full pt-4 border-t border-[#E5EAF1] dark:border-[#222736] space-y-3 pb-2">
            <div className="flex items-center gap-3 px-1">
              <div className="w-9 h-9 rounded-xl bg-violet-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
                A
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#1D1D20] dark:text-[#F4F5F8] truncate">
                  Platform Admin
                </p>
                <p className="text-[11px] text-violet-600 dark:text-violet-400 font-mono truncate">
                  {user?.email || "admin@superchatnepal.com"}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-2.5 px-3 rounded-xl text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 text-xs font-semibold flex items-center justify-center gap-2 border border-red-200/60 dark:border-red-500/20 transition-colors"
            >
              <Icon icon={Logout01Icon} size={15} />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Desktop Dock Bottom: Platform Online, Avatar & Logout */}
          <div className="hidden md:flex flex-col items-center space-y-3.5 w-full pb-8">
            {/* Admin Avatar */}
            <div className="relative group cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-violet-600 text-white font-bold text-xs flex items-center justify-center transition-transform group-hover:scale-105 shadow-xs">
                A
              </div>
              {/* Tooltip */}
              <span className="absolute left-[calc(100%+14px)] bg-zinc-900 text-white dark:bg-zinc-800 text-xs font-semibold px-2.5 py-1 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-md">
                {user?.email || "admin@superchatnepal.com"} (Superadmin)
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
