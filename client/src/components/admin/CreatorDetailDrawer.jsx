"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import Icon from "@/components/common/Icon";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { useToast } from "@/hooks/useToast";
import {
  Cancel01Icon,
  Copy01Icon,
  ExternalLinkIcon,
  Wallet01Icon,
  Invoice01Icon,
  Download01Icon,
  Search01Icon,
  Tv01Icon,
  Clock01Icon,
  Shield01Icon,
  CheckmarkCircle01Icon,
  Share01Icon,
} from "@hugeicons/core-free-icons";

const csvCell = (value) => {
  const text = String(value ?? "");
  const safeText = /^[\s]*[=+@-]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
};

export default function CreatorDetailDrawer({
  creator,
  isOpen,
  onClose,
  onSelectInLedger,
}) {
  const { addToast } = useToast();
  const [detailDataState, setDetailDataState] = useState(null);
  const [loadedCreatorId, setLoadedCreatorId] = useState(null);
  const [detailErrorState, setDetailErrorState] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGateway, setSelectedGateway] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const isLoading = Boolean(isOpen && creator?.id && loadedCreatorId !== creator.id);
  const detailError = creator?.id && detailErrorState?.creatorId === creator.id
    ? detailErrorState.message
    : "";

  // Fetch full details when creator changes
  useEffect(() => {
    if (!creator?.id || !isOpen || loadedCreatorId === creator.id) return;

    let isMounted = true;

    fetch(`/api/admin/creators/${creator.id}`, { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load creator detail");
        return res.json();
      })
      .then((data) => {
        if (isMounted) {
          setDetailDataState({ creatorId: creator.id, data });
          setLoadedCreatorId(creator.id);
        }
      })
      .catch((err) => {
        console.error("Error fetching creator detail:", err);
        if (isMounted) {
          setDetailErrorState({
            creatorId: creator.id,
            message: "Creator details could not be loaded. Check the connection and try again.",
          });
          setLoadedCreatorId(creator.id);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [creator?.id, isOpen, loadedCreatorId]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Data merged with fallback
  const currentDetail = creator?.id && detailDataState?.creatorId === creator.id
    ? detailDataState.data
    : null;
  const c = currentDetail?.creator || creator || {};
  const donations = useMemo(() => currentDetail?.donations || [], [currentDetail?.donations]);

  // Filtered donations for this creator
  const filteredDonations = useMemo(() => {
    return donations.filter((d) => {
      const supporter = (d.supporterName || "").toLowerCase();
      const msg = (d.message || "").toLowerCase();
      const q = searchQuery.toLowerCase().trim();

      const matchesSearch = !q || supporter.includes(q) || msg.includes(q);
      const matchesGateway =
        selectedGateway === "all" ||
        (d.gateway || "").toLowerCase() === selectedGateway.toLowerCase();
      const matchesStatus =
        selectedStatus === "all" ||
        (d.status || "").toLowerCase() === selectedStatus.toLowerCase();

      return matchesSearch && matchesGateway && matchesStatus;
    });
  }, [donations, searchQuery, selectedGateway, selectedStatus]);

  if (!isOpen || !creator) return null;

  const publicUrl = typeof window !== "undefined"
    ? `${window.location.origin}/donate/${c.username}`
    : `/donate/${c.username}`;
  const overlayUrl = typeof window !== "undefined"
    ? `${window.location.origin}/overlay/${c.username}`
    : `/overlay/${c.username}`;

  const copyToClipboard = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      addToast(`${label} copied to clipboard!`, "success");
    } catch {
      addToast("Could not access the clipboard. Copy the link manually.", "error");
    }
  };

  const exportCreatorCSV = () => {
    if (donations.length === 0) {
      addToast("No transactions found to export.", "info");
      return;
    }
    const headers = ["ID", "Timestamp", "Supporter", "Amount", "Gateway", "Status", "Transaction ID", "Message"];
    const rows = donations.map((d) => [
      d.id,
      d.createdAt,
      d.supporterName || "Anonymous",
      d.amount,
      d.gateway || "eSewa",
      d.status || "verified",
      d.transactionId || "",
      d.message || "",
    ].map(csvCell).join(","));

    const blob = new Blob([[headers.map(csvCell).join(","), ...rows].join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `creator-${c.username}-collections.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    addToast(`Exported ${donations.length} transactions for @${c.username}!`, "success");
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        />

        {/* Slide-over Drawer (Sidebar) */}
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 28, stiffness: 280 }}
          className="relative w-full max-w-2xl h-full bg-white dark:bg-[#11131A] border-l border-[#E5EAF1] dark:border-[#222736] shadow-2xl flex flex-col z-10 overflow-hidden text-[#1D1D20] dark:text-[#F4F5F8]"
        >
          {/* 1. DRAWER TOP BAR */}
          <div className="p-4 sm:p-5 border-b border-[#E5EAF1] dark:border-[#222736] flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-[#141722]">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-500/10 border border-orange-200/80 dark:border-orange-500/30 text-[#FF4D0A] text-[11px] font-bold uppercase tracking-wider">
                <Icon icon={Shield01Icon} size={12} />
                <span>Creator Collection Detail</span>
              </span>
              <span className="text-xs text-[#777B87] dark:text-[#949AA8] font-mono">
                ID: {c.id?.slice(0, 8)}...
              </span>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-[#777B87] hover:text-[#1D1D20] dark:hover:text-white bg-white dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736] transition-colors"
              title="Close panel (Esc)"
            >
              <Icon icon={Cancel01Icon} size={16} />
            </button>
          </div>

          {/* 2. SCROLLABLE CONTENT BODY */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {/* Creator Identity Card */}
            <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl p-4.5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div
                  className="w-13 h-13 rounded-2xl flex items-center justify-center font-heading font-black text-white text-xl shadow-sm shrink-0"
                  style={{ backgroundColor: c.themeColor || "#FF4D0A" }}
                >
                  {c.displayName ? c.displayName[0]?.toUpperCase() : "C"}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-heading font-extrabold text-base sm:text-lg text-[#1D1D20] dark:text-[#F4F5F8] truncate">
                      {c.displayName || c.username}
                    </h2>
                    <span
                      className="w-3 h-3 rounded-full ring-2 ring-white dark:ring-[#131620] shrink-0"
                      style={{ backgroundColor: c.themeColor || "#FF4D0A" }}
                      title={`Brand Theme: ${c.themeColor || "#FF4D0A"}`}
                    />
                  </div>
                  <p className="text-xs text-[#777B87] dark:text-[#949AA8] font-mono">
                    @{c.username} &bull; {c.email}
                  </p>
                  <p className="text-[11px] text-[#777B87] dark:text-[#949AA8] mt-0.5">
                    Member since {c.joinedAt ? new Date(c.joinedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Recently"}
                  </p>
                </div>
              </div>

              {/* Creator Page Link */}
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`/donate/${c.username}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-[#181C28] hover:bg-slate-100 dark:hover:bg-[#1E2333] border border-[#E5EAF1] dark:border-[#222736] text-xs font-semibold rounded-xl text-[#1D1D20] dark:text-[#F4F5F8] transition-colors"
                >
                  <span>Public Page</span>
                  <Icon icon={ExternalLinkIcon} size={13} />
                </a>
              </div>
            </div>

            {/* Collection Key Stats Grid (4 Cards) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Total Collections */}
              <div className="bg-orange-50/60 dark:bg-orange-500/10 border border-orange-200/80 dark:border-orange-500/20 rounded-xl p-3.5 space-y-1">
                <p className="text-[11px] font-bold text-[#FF4D0A] uppercase tracking-wider">
                  Total Collected
                </p>
                <p className="text-lg font-heading font-extrabold text-[#FF4D0A] font-mono">
                  रू {(c.totalCollected || 0).toLocaleString()}
                </p>
                <p className="text-[10px] text-[#777B87] dark:text-[#949AA8]">
                  Lifetime verified
                </p>
              </div>

              {/* Superchats Count */}
              <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-xl p-3.5 space-y-1">
                <p className="text-[11px] font-bold text-[#777B87] dark:text-[#949AA8] uppercase tracking-wider">
                  Superchats
                </p>
                <p className="text-lg font-heading font-extrabold text-[#1D1D20] dark:text-[#F4F5F8] font-mono">
                  {c.donationCount || 0}
                </p>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                  Completed
                </p>
              </div>

              {/* Average Superchat */}
              <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-xl p-3.5 space-y-1">
                <p className="text-[11px] font-bold text-[#777B87] dark:text-[#949AA8] uppercase tracking-wider">
                  Avg Amount
                </p>
                <p className="text-lg font-heading font-extrabold text-[#1D1D20] dark:text-[#F4F5F8] font-mono">
                  रू {(c.avgDonation || (c.donationCount > 0 ? Math.round((c.totalCollected || 0) / c.donationCount) : 0)).toLocaleString()}
                </p>
                <p className="text-[10px] text-[#777B87] dark:text-[#949AA8]">
                  Per supporter
                </p>
              </div>

              {/* Highest Superchat */}
              <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-xl p-3.5 space-y-1">
                <p className="text-[11px] font-bold text-[#777B87] dark:text-[#949AA8] uppercase tracking-wider">
                  Largest Gift
                </p>
                <p className="text-lg font-heading font-extrabold text-[#1D1D20] dark:text-[#F4F5F8] font-mono">
                  रू {(c.highestDonation || 0).toLocaleString()}
                </p>
                <p className="text-[10px] text-violet-600 dark:text-violet-400 font-medium">
                  Peak single tip
                </p>
              </div>
            </div>

            {/* Gateway Split (eSewa vs Khalti) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* eSewa */}
              <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-xl p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center justify-center">
                    eSewa
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-[#777B87] dark:text-[#949AA8]">
                      eSewa Volume
                    </p>
                    <p className="font-heading font-bold text-sm text-[#1D1D20] dark:text-[#F4F5F8] font-mono">
                      रू {(c.gateways?.esewa?.total || 0).toLocaleString()}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-[#777B87] dark:text-[#949AA8] bg-slate-50 dark:bg-[#181C28] px-2 py-1 rounded-md border border-[#E5EAF1] dark:border-[#222736]">
                  {c.gateways?.esewa?.count || 0} gifts
                </span>
              </div>

              {/* Khalti */}
              <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-xl p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 font-bold text-xs flex items-center justify-center">
                    Khalti
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-[#777B87] dark:text-[#949AA8]">
                      Khalti Volume
                    </p>
                    <p className="font-heading font-bold text-sm text-[#1D1D20] dark:text-[#F4F5F8] font-mono">
                      रू {(c.gateways?.khalti?.total || 0).toLocaleString()}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-[#777B87] dark:text-[#949AA8] bg-slate-50 dark:bg-[#181C28] px-2 py-1 rounded-md border border-[#E5EAF1] dark:border-[#222736]">
                  {c.gateways?.khalti?.count || 0} gifts
                </span>
              </div>
            </div>

            {/* Quick Stream Links & Tools */}
            <div className="bg-slate-50 dark:bg-[#141722] border border-[#E5EAF1] dark:border-[#222736] rounded-xl p-3.5 space-y-2.5">
              <p className="text-[11px] font-bold text-[#777B87] dark:text-[#949AA8] uppercase tracking-wider">
                Quick Integration Links
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {/* Public Donation URL */}
                <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736]">
                  <div className="truncate min-w-0">
                    <p className="text-[10px] text-[#777B87] font-semibold">Public Superchat Link</p>
                    <p className="font-mono text-[11px] truncate">{publicUrl}</p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(publicUrl, "Public Link")}
                    className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-[#222736] text-[#777B87] hover:text-[#1D1D20] dark:hover:text-white shrink-0"
                    title="Copy URL"
                  >
                    <Icon icon={Copy01Icon} size={14} />
                  </button>
                </div>

                {/* OBS Overlay URL */}
                <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736]">
                  <div className="truncate min-w-0">
                    <p className="text-[10px] text-[#777B87] font-semibold">OBS Overlay Source</p>
                    <p className="font-mono text-[11px] truncate">{overlayUrl}</p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(overlayUrl, "OBS Overlay URL")}
                    className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-[#222736] text-[#777B87] hover:text-[#1D1D20] dark:hover:text-white shrink-0"
                    title="Copy OBS URL"
                  >
                    <Icon icon={Tv01Icon} size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* 3. TRANSACTION / DONOR BREAKDOWN LEDGER */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <h3 className="font-heading font-extrabold text-sm text-[#1D1D20] dark:text-[#F4F5F8]">
                    Superchats Received ({filteredDonations.length})
                  </h3>
                  <p className="text-[11px] text-[#777B87] dark:text-[#949AA8]">
                    All transactions sent to this creator with donor messages
                  </p>
                </div>

                <button
                  onClick={exportCreatorCSV}
                  className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 bg-white dark:bg-[#131620] hover:bg-slate-50 dark:hover:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736] text-[11px] font-semibold rounded-xl text-[#1D1D20] dark:text-[#F4F5F8] transition-colors shadow-2xs"
                >
                  <Icon icon={Download01Icon} size={13} />
                  <span>Export CSV</span>
                </button>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-2">
                {/* Search */}
                <div className="flex-1 flex items-center gap-2 bg-slate-50 dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736] rounded-xl px-3 py-1.5">
                  <Icon icon={Search01Icon} size={14} className="text-[#777B87]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search supporter or message..."
                    className="w-full bg-transparent text-xs text-[#1D1D20] dark:text-[#F4F5F8] placeholder-[#777B87] outline-none"
                  />
                </div>

                {/* Gateway Select */}
                <select
                  value={selectedGateway}
                  onChange={(e) => setSelectedGateway(e.target.value)}
                  className="bg-slate-50 dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736] rounded-xl px-2.5 py-1.5 text-xs text-[#1D1D20] dark:text-[#F4F5F8] outline-none font-semibold cursor-pointer"
                >
                  <option value="all">All Gateways</option>
                  <option value="esewa">eSewa</option>
                  <option value="khalti">Khalti</option>
                </select>

                {/* Status Select */}
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="bg-slate-50 dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736] rounded-xl px-2.5 py-1.5 text-xs text-[#1D1D20] dark:text-[#F4F5F8] outline-none font-semibold cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="verified">Verified</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              {/* Donations Stream List */}
              {isLoading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2">
                  <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-[#777B87]">Loading creator superchat ledger...</p>
                </div>
              ) : detailError ? (
                <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-5 text-center text-sm text-rose-800">
                  <p>{detailError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setDetailErrorState(null);
                      setLoadedCreatorId(null);
                    }}
                    className="mt-3 rounded-lg border border-rose-300 bg-white px-3 py-2 text-xs font-bold text-rose-800 transition hover:bg-rose-100"
                  >
                    Try again
                  </button>
                </div>
              ) : filteredDonations.length > 0 ? (
                <div className="space-y-2.5">
                  {filteredDonations.map((d) => (
                    <div
                      key={d.id}
                      className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-xl p-3.5 space-y-2 hover:border-orange-300 dark:hover:border-orange-500/30 transition-all shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-[#1D1D20] dark:text-[#F4F5F8]">
                            {d.supporterName || "Anonymous Supporter"}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                              (d.gateway || "").toLowerCase() === "khalti"
                                ? "bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-200/60 dark:border-violet-500/20"
                                : "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-500/20"
                            }`}
                          >
                            {d.gateway || "eSewa"}
                          </span>
                          <StatusBadge status={d.status || "verified"} />
                        </div>

                        <span className="font-heading font-extrabold text-sm text-[#FF4D0A] font-mono">
                          रू {(d.amount || 0).toLocaleString()}
                        </span>
                      </div>

                      {/* Message */}
                      {d.message && (
                        <p className="text-xs text-[#777B87] dark:text-[#949AA8] bg-slate-50 dark:bg-[#181C28] p-2.5 rounded-lg italic border border-[#E5EAF1]/70 dark:border-[#222736]/70">
                          &ldquo;{d.message}&rdquo;
                        </p>
                      )}

                      <div className="flex items-center justify-between text-[11px] text-[#777B87] dark:text-[#949AA8] pt-1">
                        <span className="font-mono">
                          {new Date(d.createdAt).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        {d.transactionId && (
                          <span className="font-mono text-[10px] bg-slate-100 dark:bg-[#1A1E2B] px-1.5 py-0.5 rounded text-[#777B87]">
                            Txn: {d.transactionId}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center bg-slate-50/60 dark:bg-[#141722] rounded-xl border border-dashed border-[#E5EAF1] dark:border-[#222736] text-xs text-[#777B87]">
                  No superchats found matching your filter criteria.
                </div>
              )}
            </div>
          </div>

          {/* 3. DRAWER FOOTER */}
          <div className="p-4 sm:p-5 border-t border-[#E5EAF1] dark:border-[#222736] bg-slate-50/70 dark:bg-[#141722] flex items-center justify-between gap-3">
            <button
              onClick={() => {
                onClose();
                if (onSelectInLedger) onSelectInLedger(c.id);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-[#181C28] hover:bg-slate-100 dark:hover:bg-[#1E2333] border border-[#E5EAF1] dark:border-[#222736] text-xs font-semibold rounded-xl text-[#1D1D20] dark:text-[#F4F5F8] transition-colors shadow-2xs"
            >
              <Icon icon={Invoice01Icon} size={14} />
              <span>Filter in Platform Ledger</span>
            </button>

            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-[#FF4D0A] hover:bg-[#E04307] active:scale-98 text-white font-semibold text-xs transition-all shadow-xs"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
