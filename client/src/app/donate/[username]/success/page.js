"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import Icon from "@/components/common/Icon";
import { CheckmarkCircle01Icon, Alert01Icon } from "@hugeicons/core-free-icons";

function DonateSuccessContent() {
  const [status, setStatus] = useState("checking");
  const [errorMsg, setErrorMsg] = useState("");
  const [donateData, setDonateData] = useState(null);
  const [transactionRef] = useState(() => Math.random().toString(36).substring(7).toUpperCase());
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const username = params.username;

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

      // 1. Khalti Verification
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
            setDonateData(result.donation);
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

      // 2. eSewa Verification
      if (dataParam) {
        try {
          const response = await fetch("/api/donations/verify-esewa", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ data: dataParam }),
          });
          const result = await response.json().catch(() => ({}));
          if (response.ok && result.success) {
            setDonateData(result.donation);
            setStatus("completed");
            sessionStorage.removeItem("pending_donation_id");
          } else {
            setStatus("failed");
            setErrorMsg(result.message || result.error || "eSewa verification failed");
          }
        } catch (err) {
          console.error("eSewa verification error:", err);
          setStatus("failed");
          setErrorMsg(err.message || "Network error");
        }
        return;
      }

      // 3. Fallback check
      const donationId = sessionStorage.getItem("pending_donation_id");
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
      <div className="min-h-screen bg-[#FAF7F1] dark:bg-[#0B0D13] text-[#1D1D20] dark:text-[#F4F5F8] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md text-center space-y-5">
          <div className="w-10 h-10 border-2 border-[#E5EAF1] dark:border-[#222736] border-t-[#FF4D0A] rounded-full animate-spin mx-auto" />
          <div className="space-y-1.5">
            <h1 className="text-xl font-heading font-extrabold tracking-tight">
              Verifying Transaction
            </h1>
            <p className="text-xs sm:text-sm text-[#777B87] dark:text-[#949AA8]">
              Connecting to payment gateway...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="min-h-screen bg-[#FAF7F1] dark:bg-[#0B0D13] text-[#1D1D20] dark:text-[#F4F5F8] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl p-8 text-center space-y-6 shadow-xs">
          <div className="w-14 h-14 bg-red-50 dark:bg-red-500/10 border border-red-200/80 dark:border-red-500/20 rounded-2xl flex items-center justify-center mx-auto text-red-600 dark:text-red-400">
            <Icon icon={Alert01Icon} size={28} />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-heading font-extrabold tracking-tight">
              Payment Failed
            </h1>
            <p className="text-xs sm:text-sm text-[#777B87] dark:text-[#949AA8] max-w-md mx-auto">
              {errorMsg || "We couldn't verify your transaction with the payment gateway."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 bg-[#FF4D0A] hover:bg-[#E04307] text-white px-6 py-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => router.push(`/donate/${username}`)}
              className="flex-1 bg-slate-100 dark:bg-[#181C28] hover:bg-slate-200 dark:hover:bg-[#1E2333] border border-[#E5EAF1] dark:border-[#222736] text-[#1D1D20] dark:text-[#F4F5F8] px-6 py-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F1] dark:bg-[#0B0D13] text-[#1D1D20] dark:text-[#F4F5F8] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] rounded-2xl p-8 text-center space-y-6 shadow-xs">
        <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
          <Icon icon={CheckmarkCircle01Icon} size={28} />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold tracking-tight">
            Donation Successful
          </h1>
          <p className="text-xs sm:text-sm text-[#777B87] dark:text-[#949AA8] max-w-md mx-auto">
            Your support has been sent and will appear on stream instantly.
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736] p-5 rounded-xl">
          <div className="space-y-3">
            <div className="flex justify-between items-center pb-3 border-b border-[#E5EAF1] dark:border-[#222736]">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#777B87] dark:text-[#949AA8]">Supporter</span>
              <span className="text-sm font-bold">{donateData?.name || "Supporter"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#777B87] dark:text-[#949AA8]">Amount Sent</span>
              <span className="text-2xl font-heading font-extrabold text-[#FF4D0A]">रू {donateData?.amount || "0"}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
          <button
            type="button"
            onClick={() => router.push(`/donate/${username}`)}
            className="flex-1 bg-[#FF4D0A] hover:bg-[#E04307] text-white px-6 py-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            Support More
          </button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex-1 bg-slate-100 dark:bg-[#181C28] hover:bg-slate-200 dark:hover:bg-[#1E2333] border border-[#E5EAF1] dark:border-[#222736] text-[#1D1D20] dark:text-[#F4F5F8] px-6 py-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            Go Home
          </button>
        </div>

        <p className="text-[11px] font-mono text-[#777B87] dark:text-[#949AA8] uppercase tracking-widest">
          Ref: {transactionRef}
        </p>
      </div>
    </div>
  );
}

export default function DonateSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF7F1] dark:bg-[#0B0D13] flex flex-col items-center justify-center p-6">
          <div className="w-10 h-10 border-2 border-[#E5EAF1] dark:border-[#222736] border-t-[#FF4D0A] rounded-full animate-spin mx-auto" />
        </div>
      }
    >
      <DonateSuccessContent />
    </Suspense>
  );
}
