"use client";

import React from "react";
import Link from "next/link";
import Icon from "@/components/common/Icon";
import { Alert01Icon } from "@hugeicons/core-free-icons";

export default function ErrorPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F1] dark:bg-[#0B0D13] text-[#1D1D20] dark:text-[#F4F5F8] flex items-center justify-center p-6 text-center">
      <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] p-8 sm:p-10 rounded-2xl max-w-md w-full space-y-6 shadow-xs">
        <div className="w-14 h-14 bg-red-50 dark:bg-red-500/10 border border-red-200/80 dark:border-red-500/20 rounded-2xl flex items-center justify-center mx-auto text-red-600 dark:text-red-400">
          <Icon icon={Alert01Icon} size={26} />
        </div>
        <div>
          <h1 className="text-2xl font-heading font-extrabold text-[#1D1D20] dark:text-[#F4F5F8] tracking-tight">
            Payment Unsuccessful
          </h1>
          <p className="text-xs sm:text-sm text-[#777B87] dark:text-[#949AA8] mt-2 leading-relaxed">
            The transaction was cancelled or could not be completed. No money was deducted from your account.
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="w-full bg-[#FF4D0A] hover:bg-[#E04307] text-white font-semibold py-3 rounded-xl text-xs transition-colors cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="block w-full bg-slate-100 dark:bg-[#181C28] hover:bg-slate-200 dark:hover:bg-[#1E2333] border border-[#E5EAF1] dark:border-[#222736] text-[#1D1D20] dark:text-[#F4F5F8] font-semibold py-3 rounded-xl text-xs transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
