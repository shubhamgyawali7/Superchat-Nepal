"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import Icon from "@/components/common/Icon";
import ThemeToggle from "@/components/dashboard/ThemeToggle";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import CreatorDetailDrawer from "@/components/admin/CreatorDetailDrawer";
import {
  Shield01Icon,
  UserGroupIcon,
  Invoice01Icon,
  Wallet01Icon,
  Search01Icon,
  Download01Icon,
  Clock01Icon,
  ExternalLinkIcon,
  ArrowLeft01Icon,
  Logout01Icon,
  RefreshIcon,
  Tv01Icon,
  ArrowRight01Icon,
  Home01Icon,
} from "@hugeicons/core-free-icons";

export default function AdminDashboardClient({
  user,
  initialStats,
  initialCreators = [],
  initialDonations = [],
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabFromUrl = searchParams.get("tab");
  const { logout } = useAuth();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState(tabFromUrl || "overview"); // "overview" | "creators" | "ledger" | "gateways"
  const [stats, setStats] = useState(initialStats);
  const [creators, setCreators] = useState(initialCreators);
  const [donations, setDonations] = useState(initialDonations);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Selected Creator for Slide-over Sidebar Drawer
  const [drawerCreator, setDrawerCreator] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Filters for Creator Directory
  const [creatorSearch, setCreatorSearch] = useState("");

  // Filters for Master Transaction Ledger
  const [ledgerSearch, setLedgerSearch] = useState("");
  const [selectedGateway, setSelectedGateway] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedCreatorId, setSelectedCreatorId] = useState("all");

  // Keep activeTab in sync with URL searchParams
  useEffect(() => {
    if (tabFromUrl && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
    const creatorParam = searchParams.get("creator");
    if (creatorParam && creators.length > 0) {
      const match = creators.find(
        (c) => c.id === creatorParam || c.username === creatorParam
      );
      if (match) {
        setDrawerCreator(match);
        setIsDrawerOpen(true);
      }
    }
  }, [tabFromUrl, searchParams, creators, activeTab]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    router.replace(`/admin?tab=${tab}`, { scroll: false });
  };

  const openCreatorDrawer = (creator) => {
    setDrawerCreator(creator);
    setIsDrawerOpen(true);
  };

  const closeCreatorDrawer = () => {
    setIsDrawerOpen(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/login");
    } catch {
      router.push("/login");
    }
  };

  const refreshData = async () => {
    setIsRefreshing(true);
    try {
      const [sRes, cRes, dRes] = await Promise.all([
        fetch("/api/admin/stats", { credentials: "include" }),
        fetch("/api/admin/creators", { credentials: "include" }),
        fetch("/api/admin/donations", { credentials: "include" }),
      ]);

      if (sRes.ok) setStats(await sRes.json());
      if (cRes.ok) setCreators(await cRes.json());
      if (dRes.ok) setDonations(await dRes.json());

      addToast("Platform data refreshed successfully!", "success");
    } catch {
      addToast("Failed to refresh admin data.", "error");
    } finally {
      setIsRefreshing(false);
    }
  };

  // Filtered Creators
  const filteredCreators = useMemo(() => {
    if (!creatorSearch.trim()) return creators;
    const q = creatorSearch.toLowerCase().trim();
    return creators.filter(
      (c) =>
        c.username.toLowerCase().includes(q) ||
        (c.displayName && c.displayName.toLowerCase().includes(q)) ||
        (c.email && c.email.toLowerCase().includes(q))
    );
  }, [creators, creatorSearch]);

  // Filtered Ledger Donations
  const filteredDonations = useMemo(() => {
    return donations.filter((d) => {
      const supporter = (d.supporterName || "").toLowerCase();
      const message = (d.message || "").toLowerCase();
      const creatorName = (d.streamer?.displayName || d.streamer?.username || "").toLowerCase();
      const q = ledgerSearch.toLowerCase().trim();

      const matchesSearch =
        !q || supporter.includes(q) || message.includes(q) || creatorName.includes(q);
      const matchesGateway =
        selectedGateway === "all" ||
        (d.gateway || "").toLowerCase() === selectedGateway.toLowerCase();
      const matchesStatus =
        selectedStatus === "all" ||
        (d.status || "").toLowerCase() === selectedStatus.toLowerCase();
      const matchesCreator =
        selectedCreatorId === "all" || d.streamer?.id === selectedCreatorId;

      return matchesSearch && matchesGateway && matchesStatus && matchesCreator;
    });
  }, [donations, ledgerSearch, selectedGateway, selectedStatus, selectedCreatorId]);

  // Export Master Ledger to CSV
  const exportMasterCSV = () => {
    if (filteredDonations.length === 0) {
      addToast("No transactions to export.", "info");
      return;
    }

    const headers = "ID,Timestamp,Creator,Creator_Username,Supporter,Amount,Gateway,Status,Transaction_ID,Message\n";
    const rows = filteredDonations
      .map(
        (d) =>
          `"${d.id}","${d.createdAt}","${d.streamer?.displayName || ""}","${d.streamer?.username || ""}","${d.supporterName || "Anonymous"}","${d.amount}","${d.gateway || "eSewa"}","${d.status || "verified"}","${d.transactionId || ""}","${(d.message || "").replace(/"/g, '""')}"`
      )
      .join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `superchat-platform-ledger-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    addToast("Platform ledger exported to CSV!", "success");
  };

  const totalRevenue = stats?.totalRevenue || 0;
  const totalVerifiedCount = stats?.totalVerifiedCount || 0;
  const totalCreatorsCount = stats?.totalCreatorsCount || creators.length || 0;
  const todayRevenue = stats?.todayRevenue || 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-7 max-w-[1600px] mx-auto text-[#1D1D20] dark:text-[#F4F5F8]">
      {/* 1. TOP ADMIN HEADER */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E5EAF1] pb-5 dark:border-[#222736]">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-violet-50 dark:bg-violet-500/10 border border-violet-200/80 dark:border-violet-500/30 text-violet-700 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <Icon icon={Shield01Icon} size={14} />
              <span>Superadmin Portal</span>
            </span>
            <span className="text-xs text-[#777B87] dark:text-[#949AA8] font-mono">
              {user.email}
            </span>
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#1D1D20] dark:text-[#F4F5F8] sm:text-3xl">
            Platform Analytics &amp; Creator Oversight
          </h1>
        </div>

        {/* Controls - Single cleanly aligned flex bar */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 lg:justify-end shrink-0">
          <ThemeToggle className="h-9" />

          {/* Quick Inspect Creator Dropdown */}
          {creators.length > 0 && (
            <div className="relative">
              <select
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) return;
                  const match = creators.find((c) => c.id === val);
                  if (match) openCreatorDrawer(match);
                  e.target.value = "";
                }}
                defaultValue=""
                className="h-9 w-40 sm:w-48 appearance-none rounded-xl border border-[#E5EAF1] bg-white pl-3 pr-8 text-xs font-semibold text-[#1D1D20] shadow-2xs outline-none transition-colors hover:bg-slate-50 dark:border-[#222736] dark:bg-[#131620] dark:text-[#F4F5F8] dark:hover:bg-[#181C28] cursor-pointer truncate"
              >
                <option value="" disabled>
                  Inspect Creator...
                </option>
                {creators.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.displayName || c.username} (@{c.username}) — रू {(c.totalCollected || 0).toLocaleString()}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#777B87] dark:text-[#949AA8]">
                <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          )}

          {/* Refresh Button */}
          <button
            onClick={refreshData}
            disabled={isRefreshing}
            className="inline-flex h-9 items-center gap-1.5 px-3 rounded-xl border border-[#E5EAF1] bg-white hover:bg-slate-50 dark:border-[#222736] dark:bg-[#131620] dark:hover:bg-[#181C28] text-xs font-semibold text-[#1D1D20] dark:text-[#F4F5F8] transition-colors shadow-2xs disabled:opacity-50"
            title="Refresh Data"
          >
            <Icon icon={RefreshIcon} size={14} className={isRefreshing ? "animate-spin text-[#FF4D0A]" : ""} />
            <span>Refresh</span>
          </button>

          {/* Switch to Creator Dashboard */}
          <Link
            href="/dashboard"
            className="inline-flex h-9 items-center gap-1.5 px-3 rounded-xl border border-[#E5EAF1] bg-white hover:bg-slate-50 dark:border-[#222736] dark:bg-[#131620] dark:hover:bg-[#181C28] text-xs font-semibold text-[#1D1D20] dark:text-[#F4F5F8] transition-colors shadow-2xs whitespace-nowrap"
          >
            <Icon icon={ArrowLeft01Icon} size={14} />
            <span>Streamer Dashboard</span>
          </Link>

          {/* Sign Out */}
          <button
            onClick={handleLogout}
            className="inline-flex h-9 items-center gap-1.5 px-3 rounded-xl border border-red-200/70 bg-red-50 hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:hover:bg-red-500/20 text-xs font-semibold text-red-600 dark:text-red-400 transition-colors shadow-2xs whitespace-nowrap"
          >
            <Icon icon={Logout01Icon} size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* 2. PLATFORM OVERVIEW STATS (4 CARDS) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Platform Volume"
          prefix="रू"
          value={totalRevenue.toLocaleString()}
          subtext="All-time verified collections"
          icon={Wallet01Icon}
          iconColor="text-[#FF4D0A]"
          iconBg="bg-orange-50 dark:bg-orange-500/10"
        />
        <StatCard
          label="Total Superchats"
          value={totalVerifiedCount.toLocaleString()}
          subtext="Completed donor payouts"
          icon={Invoice01Icon}
          iconColor="text-emerald-600 dark:text-emerald-400"
          iconBg="bg-emerald-50 dark:bg-emerald-500/10"
        />
        <StatCard
          label="Registered Creators"
          value={totalCreatorsCount.toLocaleString()}
          subtext="Streamers using platform"
          icon={UserGroupIcon}
          iconColor="text-violet-600 dark:text-violet-400"
          iconBg="bg-violet-50 dark:bg-violet-500/10"
        />
        <StatCard
          label="Today's Volume"
          prefix="रू"
          value={todayRevenue.toLocaleString()}
          subtext={`${stats?.todayCount || 0} donations today`}
          icon={Clock01Icon}
          iconColor="text-sky-600 dark:text-sky-400"
          iconBg="bg-sky-50 dark:bg-sky-500/10"
        />
      </div>

      {/* 3. GATEWAY VOLUME BREAKDOWN */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* eSewa Breakdown */}
        <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl p-4.5 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-sm">
              eSewa
            </div>
            <div>
              <p className="text-xs font-semibold text-[#777B87] dark:text-[#949AA8] uppercase tracking-wider">
                eSewa Processed
              </p>
              <p className="text-lg font-heading font-extrabold text-[#1D1D20] dark:text-[#F4F5F8] font-mono">
                रू {(stats?.gateways?.esewa?.total || 0).toLocaleString()}
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-semibold text-[#777B87] dark:text-[#949AA8] bg-slate-50 dark:bg-[#181C28] px-3 py-1.5 rounded-xl border border-[#E5EAF1] dark:border-[#222736]">
            {stats?.gateways?.esewa?.count || 0} transactions
          </span>
        </div>

        {/* Khalti Breakdown */}
        <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl p-4.5 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-sm">
              Khalti
            </div>
            <div>
              <p className="text-xs font-semibold text-[#777B87] dark:text-[#949AA8] uppercase tracking-wider">
                Khalti Processed
              </p>
              <p className="text-lg font-heading font-extrabold text-[#1D1D20] dark:text-[#F4F5F8] font-mono">
                रू {(stats?.gateways?.khalti?.total || 0).toLocaleString()}
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-semibold text-[#777B87] dark:text-[#949AA8] bg-slate-50 dark:bg-[#181C28] px-3 py-1.5 rounded-xl border border-[#E5EAF1] dark:border-[#222736]">
            {stats?.gateways?.khalti?.count || 0} transactions
          </span>
        </div>
      </div>

      {/* 4. MAIN TABS NAVIGATION */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5EAF1] dark:border-[#222736] pb-2">
          <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto">
            <button
              type="button"
              onClick={() => switchTab("overview")}
              className={`pb-2 px-1 text-sm font-bold flex items-center gap-1.5 border-b-2 transition-all whitespace-nowrap ${activeTab === "overview"
                ? "border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400"
                : "border-transparent text-[#777B87] dark:text-[#949AA8] hover:text-[#1D1D20] dark:hover:text-white"
                }`}
            >
              <Icon icon={Home01Icon} size={16} />
              <span>Overview</span>
            </button>

            <button
              type="button"
              onClick={() => switchTab("creators")}
              className={`pb-2 px-1 text-sm font-bold flex items-center gap-1.5 border-b-2 transition-all whitespace-nowrap ${activeTab === "creators"
                ? "border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400"
                : "border-transparent text-[#777B87] dark:text-[#949AA8] hover:text-[#1D1D20] dark:hover:text-white"
                }`}
            >
              <Icon icon={UserGroupIcon} size={16} />
              <span>Creators &amp; Collections ({creators.length})</span>
            </button>

            <button
              type="button"
              onClick={() => switchTab("ledger")}
              className={`pb-2 px-1 text-sm font-bold flex items-center gap-1.5 border-b-2 transition-all whitespace-nowrap ${activeTab === "ledger"
                ? "border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400"
                : "border-transparent text-[#777B87] dark:text-[#949AA8] hover:text-[#1D1D20] dark:hover:text-white"
                }`}
            >
              <Icon icon={Invoice01Icon} size={16} />
              <span>Master Ledger ({donations.length})</span>
            </button>

            <button
              type="button"
              onClick={() => switchTab("gateways")}
              className={`pb-2 px-1 text-sm font-bold flex items-center gap-1.5 border-b-2 transition-all whitespace-nowrap ${activeTab === "gateways"
                ? "border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400"
                : "border-transparent text-[#777B87] dark:text-[#949AA8] hover:text-[#1D1D20] dark:hover:text-white"
                }`}
            >
              <Icon icon={Wallet01Icon} size={16} />
              <span>Gateways</span>
            </button>
          </div>

          {activeTab === "ledger" && (
            <button
              onClick={exportMasterCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-[#131620] hover:bg-slate-50 dark:hover:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736] text-[#1D1D20] dark:text-[#F4F5F8] text-xs font-semibold rounded-xl transition-colors shadow-2xs shrink-0 self-start sm:self-auto"
            >
              <Icon icon={Download01Icon} size={13} />
              <span>Export Master CSV</span>
            </button>
          )}
        </div>

        {/* TAB 0: PLATFORM OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Recent Platform Donations Table */}
            <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl overflow-hidden shadow-xs">
              <div className="p-4 sm:p-5 border-b border-[#E5EAF1] dark:border-[#222736] flex items-center justify-between">
                <div>
                  <h3 className="font-heading font-extrabold text-sm sm:text-base text-[#1D1D20] dark:text-[#F4F5F8]">
                    Recent Platform Superchats
                  </h3>
                  <p className="text-xs text-[#777B87] dark:text-[#949AA8]">
                    Latest transactions across all streamers in real-time
                  </p>
                </div>
                <button
                  onClick={() => switchTab("ledger")}
                  className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>View all ledger</span>
                  <Icon icon={ArrowRight01Icon} size={13} />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E5EAF1] dark:border-[#222736] bg-slate-50/70 dark:bg-[#181C28] text-[11px] text-[#777B87] dark:text-[#949AA8] font-bold uppercase tracking-wider">
                      <th className="px-5 py-3">Time</th>
                      <th className="px-5 py-3">Creator</th>
                      <th className="px-5 py-3">Supporter</th>
                      <th className="px-5 py-3">Amount</th>
                      <th className="px-5 py-3">Gateway</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Message</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAF1] dark:divide-[#222736]">
                    {donations.slice(0, 8).map((d) => (
                      <tr key={d.id} className="hover:bg-slate-50/70 dark:hover:bg-[#181C28]/60 transition-colors">
                        <td className="px-5 py-3 text-[#777B87] dark:text-[#949AA8] font-mono whitespace-nowrap">
                          {new Date(d.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </td>
                        <td className="px-5 py-3 font-semibold text-[#1D1D20] dark:text-[#F4F5F8]">
                          @{d.streamer?.username || "creator"}
                        </td>
                        <td className="px-5 py-3 text-[#1D1D20] dark:text-[#F4F5F8]">
                          {d.supporterName || "Anonymous"}
                        </td>
                        <td className="px-5 py-3 font-mono font-bold text-violet-600 dark:text-violet-400">
                          रू {d.amount?.toLocaleString()}
                        </td>
                        <td className="px-5 py-3 uppercase font-semibold text-[#777B87]">
                          {d.gateway || "eSewa"}
                        </td>
                        <td className="px-5 py-3">
                          <StatusBadge status={d.status || "verified"} />
                        </td>
                        <td className="px-5 py-3 text-[#777B87] dark:text-[#949AA8] italic max-w-xs truncate">
                          {d.message ? `"${d.message}"` : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Creator Leaderboard Preview */}
            <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-heading font-extrabold text-sm sm:text-base text-[#1D1D20] dark:text-[#F4F5F8]">
                    Top Creators by Volume
                  </h3>
                  <p className="text-xs text-[#777B87] dark:text-[#949AA8]">
                    Leading streamers generating revenue
                  </p>
                </div>
                <button
                  onClick={() => switchTab("creators")}
                  className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>View all creators</span>
                  <Icon icon={ArrowRight01Icon} size={13} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                {creators.slice(0, 3).map((c, idx) => (
                  <div
                    key={c.id}
                    onClick={() => openCreatorDrawer(c)}
                    className="p-3.5 rounded-xl border border-[#E5EAF1] dark:border-[#222736] hover:border-violet-300 dark:hover:border-violet-500/40 bg-slate-50/50 dark:bg-[#181C28]/50 cursor-pointer transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-bold font-mono text-[#777B87]">
                        #{idx + 1}
                      </span>
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white text-xs shrink-0"
                        style={{ backgroundColor: c.themeColor || "#FF4D0A" }}
                      >
                        {c.displayName ? c.displayName[0]?.toUpperCase() : "C"}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-[#1D1D20] dark:text-[#F4F5F8] truncate group-hover:text-violet-600 transition-colors">
                          {c.displayName || c.username}
                        </p>
                        <p className="text-[11px] text-[#777B87] font-mono truncate">
                          @{c.username}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-heading font-extrabold text-xs text-violet-600 dark:text-violet-400 font-mono">
                        रू {(c.totalCollected || 0).toLocaleString()}
                      </p>
                      <p className="text-[10px] text-[#777B87]">
                        {c.donationCount || 0} gifts
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GATEWAY ANALYTICS */}
        {activeTab === "gateways" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* eSewa Deep Dive */}
              <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-base">
                      eSewa
                    </div>
                    <div>
                      <h3 className="font-heading font-extrabold text-sm text-[#1D1D20] dark:text-[#F4F5F8]">
                        eSewa Nepal Gateway
                      </h3>
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                        Active &bull; Instant Verification
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 border border-emerald-200/80 dark:border-emerald-500/30">
                    Primary
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736]">
                    <p className="text-[11px] font-bold text-[#777B87] uppercase">Total Processed</p>
                    <p className="text-lg font-heading font-extrabold text-[#1D1D20] dark:text-[#F4F5F8] font-mono">
                      रू {(stats?.gateways?.esewa?.total || 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736]">
                    <p className="text-[11px] font-bold text-[#777B87] uppercase">Completed Payouts</p>
                    <p className="text-lg font-heading font-extrabold text-[#1D1D20] dark:text-[#F4F5F8] font-mono">
                      {stats?.gateways?.esewa?.count || 0} txns
                    </p>
                  </div>
                </div>
              </div>

              {/* Khalti Deep Dive */}
              <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-base">
                      Khalti
                    </div>
                    <div>
                      <h3 className="font-heading font-extrabold text-sm text-[#1D1D20] dark:text-[#F4F5F8]">
                        Khalti Digital Wallet
                      </h3>
                      <p className="text-xs text-violet-600 dark:text-violet-400 font-medium">
                        Active &bull; ePayment Direct
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-violet-50 dark:bg-violet-500/10 text-violet-600 border border-violet-200/80 dark:border-violet-500/30">
                    Direct
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736]">
                    <p className="text-[11px] font-bold text-[#777B87] uppercase">Total Processed</p>
                    <p className="text-lg font-heading font-extrabold text-[#1D1D20] dark:text-[#F4F5F8] font-mono">
                      रू {(stats?.gateways?.khalti?.total || 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736]">
                    <p className="text-[11px] font-bold text-[#777B87] uppercase">Completed Payouts</p>
                    <p className="text-lg font-heading font-extrabold text-[#1D1D20] dark:text-[#F4F5F8] font-mono">
                      {stats?.gateways?.khalti?.count || 0} txns
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: ALL CREATORS DIRECTORY */}
        {activeTab === "creators" && (
          <div className="space-y-4">
            {/* Creator Search Bar */}
            <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl p-3.5 shadow-xs flex items-center gap-3">
              <Icon icon={Search01Icon} size={16} className="text-[#777B87] dark:text-[#949AA8]" />
              <input
                type="text"
                value={creatorSearch}
                onChange={(e) => setCreatorSearch(e.target.value)}
                placeholder="Search creator by username, display name, or email..."
                className="w-full bg-transparent text-xs text-[#1D1D20] dark:text-[#F4F5F8] placeholder-[#777B87] outline-none"
              />
              <span className="text-xs text-[#777B87] dark:text-[#949AA8] font-mono shrink-0">
                {filteredCreators.length} creator{filteredCreators.length === 1 ? "" : "s"}
              </span>
            </div>

            {/* Creators Table */}
            <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAF1] dark:border-[#222736] bg-slate-50/70 dark:bg-[#181C28] text-xs text-[#777B87] dark:text-[#949AA8] font-bold uppercase tracking-wider">
                      <th className="px-5 py-3.5">Creator</th>
                      <th className="px-5 py-3.5">Email</th>
                      <th className="px-5 py-3.5">Total Collected</th>
                      <th className="px-5 py-3.5">Superchats</th>
                      <th className="px-5 py-3.5">Last Donation</th>
                      <th className="px-5 py-3.5">Joined</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAF1] dark:divide-[#222736] text-xs">
                    {filteredCreators.length > 0 ? (
                      filteredCreators.map((creator) => (
                        <tr
                          key={creator.id}
                          onClick={() => openCreatorDrawer(creator)}
                          className="hover:bg-orange-50/40 dark:hover:bg-[#181C28]/80 transition-colors cursor-pointer group"
                          title="Click to view creator collections and details"
                        >
                          {/* Creator Avatar & Name */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-9 h-9 rounded-xl flex items-center justify-center font-heading font-black text-white text-sm shadow-xs shrink-0 group-hover:scale-105 transition-transform"
                                style={{ backgroundColor: creator.themeColor || "#FF4D0A" }}
                              >
                                {creator.displayName[0]?.toUpperCase() || "S"}
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-sm text-[#1D1D20] dark:text-[#F4F5F8] truncate group-hover:text-[#FF4D0A] transition-colors">
                                  {creator.displayName}
                                </p>
                                <p className="text-xs text-[#777B87] dark:text-[#949AA8] font-mono">
                                  @{creator.username}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="px-5 py-4 text-[#777B87] dark:text-[#949AA8] font-mono">
                            {creator.email}
                          </td>

                          {/* Total Collected */}
                          <td className="px-5 py-4 font-heading font-extrabold text-sm text-[#FF4D0A] font-mono">
                            रू {creator.totalCollected.toLocaleString()}
                          </td>

                          {/* Donation Count */}
                          <td className="px-5 py-4 font-semibold text-[#1D1D20] dark:text-[#F4F5F8]">
                            {creator.donationCount} superchat{creator.donationCount === 1 ? "" : "s"}
                          </td>

                          {/* Last Donation Date */}
                          <td className="px-5 py-4 text-[#777B87] dark:text-[#949AA8] font-mono whitespace-nowrap">
                            {creator.lastDonationAt
                              ? new Date(creator.lastDonationAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })
                              : "No donations yet"}
                          </td>

                          {/* Joined Date */}
                          <td className="px-5 py-4 text-[#777B87] dark:text-[#949AA8] font-mono whitespace-nowrap">
                            {new Date(creator.joinedAt).toLocaleDateString()}
                          </td>

                          {/* Action Buttons */}
                          <td className="px-5 py-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openCreatorDrawer(creator);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-orange-50 dark:bg-orange-500/15 hover:bg-orange-100 dark:hover:bg-orange-500/25 text-[#FF4D0A] font-semibold text-[11px] border border-orange-200/80 dark:border-orange-500/30 transition-colors shadow-2xs"
                                title="Inspect Creator Collections & Settings"
                              >
                                <span>Details</span>
                                <Icon icon={ArrowRight01Icon} size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedCreatorId(creator.id);
                                  setActiveTab("ledger");
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#181C28] hover:bg-slate-200 dark:hover:bg-[#1E2333] text-[#1D1D20] dark:text-[#F4F5F8] font-semibold text-[11px] border border-[#E5EAF1] dark:border-[#222736] transition-colors"
                              >
                                View Ledger
                              </button>
                              <a
                                href={`/donate/${creator.username}`}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="p-1.5 rounded-lg text-[#777B87] hover:text-[#1D1D20] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#181C28] transition-colors"
                                title="View Public Donation Page"
                              >
                                <Icon icon={ExternalLinkIcon} size={14} />
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="px-6 py-12 text-center text-xs text-[#777B87] dark:text-[#949AA8]">
                          No creators matched your search criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MASTER TRANSACTION LEDGER ("HOW, WHEN, WHO, HOW MUCH") */}
        {activeTab === "ledger" && (
          <div className="space-y-4">
            {/* Ledger Filter Bar */}
            <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Search Input */}
              <div className="relative flex-1 max-w-md">
                <Icon
                  icon={Search01Icon}
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#777B87] dark:text-[#949AA8]"
                />
                <input
                  type="text"
                  value={ledgerSearch}
                  onChange={(e) => setLedgerSearch(e.target.value)}
                  placeholder="Search by supporter, message, or creator..."
                  className="w-full pl-9 pr-3.5 py-2 bg-slate-50 dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736] focus:border-[#FF4D0A] rounded-xl text-xs text-[#1D1D20] dark:text-[#F4F5F8] placeholder-[#777B87] outline-none"
                />
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Creator Filter */}
                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-[#181C28] px-3 py-1.5 rounded-xl border border-[#E5EAF1] dark:border-[#222736] text-xs">
                  <span className="text-[#777B87] dark:text-[#949AA8] font-medium">Creator:</span>
                  <select
                    value={selectedCreatorId}
                    onChange={(e) => setSelectedCreatorId(e.target.value)}
                    className="bg-transparent text-[#1D1D20] dark:text-[#F4F5F8] font-semibold outline-none cursor-pointer max-w-[150px] truncate"
                  >
                    <option value="all">All Creators</option>
                    {creators.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.displayName || c.username} (@{c.username})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Gateway Filter */}
                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-[#181C28] px-3 py-1.5 rounded-xl border border-[#E5EAF1] dark:border-[#222736] text-xs">
                  <span className="text-[#777B87] dark:text-[#949AA8] font-medium">Gateway:</span>
                  <select
                    value={selectedGateway}
                    onChange={(e) => setSelectedGateway(e.target.value)}
                    className="bg-transparent text-[#1D1D20] dark:text-[#F4F5F8] font-semibold outline-none cursor-pointer"
                  >
                    <option value="all">All</option>
                    <option value="esewa">eSewa</option>
                    <option value="khalti">Khalti</option>
                  </select>
                </div>

                {/* Status Filter */}
                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-[#181C28] px-3 py-1.5 rounded-xl border border-[#E5EAF1] dark:border-[#222736] text-xs">
                  <span className="text-[#777B87] dark:text-[#949AA8] font-medium">Status:</span>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="bg-transparent text-[#1D1D20] dark:text-[#F4F5F8] font-semibold outline-none cursor-pointer"
                  >
                    <option value="all">All</option>
                    <option value="verified">Verified</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>

                {selectedCreatorId !== "all" && (
                  <button
                    onClick={() => setSelectedCreatorId("all")}
                    className="text-xs text-[#FF4D0A] font-semibold hover:underline px-1"
                  >
                    Reset Creator Filter
                  </button>
                )}

                <span className="text-xs text-[#777B87] dark:text-[#949AA8] font-mono px-1">
                  {filteredDonations.length} records
                </span>
              </div>
            </div>

            {/* Master Ledger Table */}
            <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAF1] dark:border-[#222736] bg-slate-50/70 dark:bg-[#181C28] text-xs text-[#777B87] dark:text-[#949AA8] font-bold uppercase tracking-wider">
                      <th className="px-5 py-3.5">When (Date &amp; Time)</th>
                      <th className="px-5 py-3.5">Creator (Recipient)</th>
                      <th className="px-5 py-3.5">Who (Supporter)</th>
                      <th className="px-5 py-3.5">How Much</th>
                      <th className="px-5 py-3.5">Gateway</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Message</th>
                      <th className="px-5 py-3.5">Tx ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAF1] dark:divide-[#222736] text-xs">
                    {filteredDonations.length > 0 ? (
                      filteredDonations.map((d) => (
                        <tr
                          key={d.id}
                          className="hover:bg-slate-50/70 dark:hover:bg-[#181C28]/60 transition-colors"
                        >
                          {/* Timestamp */}
                          <td className="px-5 py-3.5 text-[#777B87] dark:text-[#949AA8] font-mono whitespace-nowrap">
                            {new Date(d.createdAt).toLocaleString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>

                          {/* Creator */}
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <Link
                              href={`/donate/${d.streamer?.username}`}
                              target="_blank"
                              className="font-bold text-[#1D1D20] dark:text-[#F4F5F8] hover:text-[#FF4D0A] transition-colors"
                            >
                              {d.streamer?.displayName || d.streamer?.username || "Unknown"}
                            </Link>
                            <span className="block text-[11px] text-[#777B87] dark:text-[#949AA8] font-mono">
                              @{d.streamer?.username}
                            </span>
                          </td>

                          {/* Supporter */}
                          <td className="px-5 py-3.5 font-semibold text-[#1D1D20] dark:text-[#F4F5F8] whitespace-nowrap">
                            {d.supporterName || "Anonymous"}
                          </td>

                          {/* Amount */}
                          <td className="px-5 py-3.5 font-bold font-mono text-sm text-[#FF4D0A] whitespace-nowrap">
                            रू {parseFloat(d.amount).toLocaleString()}
                          </td>

                          {/* Gateway */}
                          <td className="px-5 py-3.5 uppercase font-semibold text-[#1D1D20] dark:text-[#F4F5F8] whitespace-nowrap">
                            {d.gateway || "eSewa"}
                          </td>

                          {/* Status */}
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <StatusBadge status={d.status || "verified"} />
                          </td>

                          {/* Message */}
                          <td className="px-5 py-3.5 text-[#777B87] dark:text-[#949AA8] italic max-w-xs truncate">
                            {d.message ? `"${d.message}"` : "—"}
                          </td>

                          {/* Transaction ID */}
                          <td className="px-5 py-3.5 text-[#777B87] dark:text-[#949AA8] font-mono text-[11px] max-w-[120px] truncate" title={d.transactionId}>
                            {d.transactionId || "—"}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8" className="px-6 py-14 text-center text-xs text-[#777B87] dark:text-[#949AA8]">
                          No transactions found matching the filter criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Creator Detail Slide-over Sidebar Drawer */}
      <CreatorDetailDrawer
        creator={drawerCreator}
        isOpen={isDrawerOpen}
        onClose={closeCreatorDrawer}
        onSelectInLedger={(creatorId) => {
          setSelectedCreatorId(creatorId);
          setActiveTab("ledger");
        }}
      />
    </div>
  );
}
