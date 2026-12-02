"use client";

import React, { Suspense, useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Icon from "@/components/common/Icon";
import { CheckmarkCircle01Icon, Alert01Icon } from "@hugeicons/core-free-icons";

function DonateSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState("checking");
  const [errorMsg, setErrorMsg] = useState("");
  const [streamerName, setStreamerName] = useState(() => searchParams.get("streamer") || "");

  useEffect(() => {
    const verifyPayment = async () => {
      const dataParam = searchParams.get("data");
      const pidxParam = searchParams.get("pidx");
      const khaltiStatus = searchParams.get("status");
      const purchaseOrderId = searchParams.get("purchase_order_id");

      // Handle user cancellation on Khalti
      if (khaltiStatus && khaltiStatus.toLowerCase().includes("cancel")) {
        setStatus("failed");
        setErrorMsg("Payment was canceled on Khalti.");
        return;
      }

      // 1. Khalti verification
      if (pidxParam) {
        try {
          const response = await fetch("/api/donations/verify-khalti", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              pidx: pidxParam,
              purchase_order_id: purchaseOrderId,
            }),
          });

          const result = await response.json().catch(() => ({}));
          if (response.ok && result.success) {
            if (result.donation?.streamer) {
              setStreamerName(result.donation.streamer);
            }
            setStatus("completed");
            sessionStorage.removeItem("pending_donation_id");
          } else {
            setStatus("failed");
            setErrorMsg(result.message || result.error || "Khalti verification failed");
          }
        } catch (err) {
          console.error("Khalti verification error:", err);
          setStatus("failed");
          setErrorMsg(err.message || "Network error while verifying Khalti");
        }
        return;
      }

      // 2. eSewa verification
      if (dataParam) {
        try {
          const response = await fetch("/api/donations/verify-esewa", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ data: dataParam }),
          });

          if (response.ok) {
            const result = await response.json().catch(() => ({}));
            if (result.success) {
              if (result.donation?.streamer) {
                setStreamerName(result.donation.streamer);
              }
              setStatus("completed");
              sessionStorage.removeItem("pending_donation_id");
            } else {
              setStatus("failed");
              setErrorMsg(result.message || "Verification failed");
            }
          } else {
            const err = await response.json().catch(() => ({}));
            setStatus("failed");
            setErrorMsg(err.error || "Verification failed");
          }
        } catch (err) {
          console.error("Verification error:", err);
          setStatus("failed");
          setErrorMsg(err.message || "Network error");
        }
        return;
      }

      const donationId = typeof window !== "undefined" ? sessionStorage.getItem("pending_donation_id") : null;
      if (!donationId) {
        setStatus("completed");
        return;
      }
      setStatus("failed");
      setErrorMsg("No payment data received from gateway.");
    };

    verifyPayment();
  }, [searchParams]);

  if (status === "checking") {
    return (
      <div className="min-h-screen bg-[#FAF7F1] dark:bg-[#0B0D13] text-[#1D1D20] dark:text-[#F4F5F8] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-10 h-10 rounded-full border-2 border-[#E5EAF1] dark:border-[#222736] border-t-[#FF4D0A] animate-spin mb-5" />
        <h1 className="text-xl font-heading font-extrabold tracking-tight">
          Verifying Payment
        </h1>
        <p className="text-xs sm:text-sm text-[#777B87] dark:text-[#949AA8] mt-1.5">
          Connecting to payment gateway to confirm your superchat...
        </p>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="min-h-screen bg-[#FAF7F1] dark:bg-[#0B0D13] text-[#1D1D20] dark:text-[#F4F5F8] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl p-8 max-w-md w-full space-y-5 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200/80 dark:border-red-500/20 flex items-center justify-center text-red-600 dark:text-red-400 mx-auto">
            <Icon icon={Alert01Icon} size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-heading font-extrabold tracking-tight text-[#1D1D20] dark:text-[#F4F5F8]">
              Payment Not Completed
            </h1>
            <p className="text-xs sm:text-sm text-[#777B87] dark:text-[#949AA8] mt-2">
              {errorMsg || "The transaction could not be verified."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.back()}
            className="w-full bg-[#FF4D0A] hover:bg-[#E04307] text-white px-6 py-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F1] dark:bg-[#0B0D13] text-[#1D1D20] dark:text-[#F4F5F8] flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl p-8 max-w-md w-full space-y-6 shadow-xs">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto">
          <Icon icon={CheckmarkCircle01Icon} size={28} />
        </div>

        <div>
          <h1 className="text-2xl font-heading font-extrabold tracking-tight">
            Donation Verified
          </h1>
          <p className="text-xs sm:text-sm text-[#777B87] dark:text-[#949AA8] mt-2">
            Your superchat has been confirmed and delivered to the stream overlay.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
          {streamerName ? (
            <Link
              href={`/donate/${streamerName}`}
              className="w-full sm:flex-1 bg-[#FF4D0A] hover:bg-[#E04307] text-white px-5 py-3 rounded-xl text-xs font-semibold transition-colors"
            >
              Send Another
            </Link>
          ) : null}
          <Link
            href="/"
            className="w-full sm:flex-1 bg-slate-100 dark:bg-[#181C28] hover:bg-slate-200 dark:hover:bg-[#1E2333] border border-[#E5EAF1] dark:border-[#222736] text-[#1D1D20] dark:text-[#F4F5F8] px-5 py-3 rounded-xl text-xs font-semibold transition-colors"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function DonateSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF7F1] dark:bg-[#0B0D13] flex flex-col items-center justify-center p-6">
          <div className="w-10 h-10 rounded-full border-2 border-[#E5EAF1] dark:border-[#222736] border-t-[#FF4D0A] animate-spin" />
        </div>
      }
    >
      <DonateSuccessContent />
    </Suspense>
  );
}
