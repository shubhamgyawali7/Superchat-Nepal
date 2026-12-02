"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/common/Icon";
import { Wallet01Icon, InformationCircleIcon } from "@hugeicons/core-free-icons";

export default function KhaltiComingSoon() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#FAF7F1] dark:bg-[#0B0D13] text-[#1D1D20] dark:text-[#F4F5F8] flex items-center justify-center p-6 text-center">
      <div className="bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] p-8 sm:p-10 rounded-2xl max-w-md w-full space-y-6 shadow-xs">
        <div className="w-14 h-14 bg-orange-50 dark:bg-orange-500/10 border border-orange-200/80 dark:border-orange-500/20 rounded-2xl flex items-center justify-center mx-auto text-[#FF4D0A]">
          <Icon icon={Wallet01Icon} size={26} />
        </div>
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#777B87] dark:text-[#949AA8] bg-slate-100 dark:bg-[#181C28] px-3 py-1 rounded-full border border-[#E5EAF1] dark:border-[#222736]">
            Khalti Gateway
          </span>
          <h1 className="text-2xl font-heading font-extrabold text-[#1D1D20] dark:text-[#F4F5F8] tracking-tight mt-3">
            Sandbox Active
          </h1>
          <p className="text-xs sm:text-sm text-[#777B87] dark:text-[#949AA8] mt-2 leading-relaxed">
            Khalti payment is now active in sandbox mode on the streamer donation form.
          </p>
          <div className="mt-4 p-3 bg-slate-50 dark:bg-[#181C28] border border-[#E5EAF1] dark:border-[#222736] rounded-xl text-xs text-[#1D1D20] dark:text-[#F4F5F8] font-medium flex items-center justify-center gap-2">
            <Icon icon={InformationCircleIcon} size={16} className="text-[#FF4D0A]" />
            <span>Select Khalti directly on the donation form to test.</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => router.back()}
          className="w-full bg-[#FF4D0A] hover:bg-[#E04307] text-white font-semibold py-3 rounded-xl text-xs transition-colors cursor-pointer"
        >
          Back to Donation
        </button>
      </div>
    </div>
  );
}
