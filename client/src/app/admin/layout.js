import { Suspense } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";

export const metadata = {
  title: "Superadmin Portal - Superchat Nepal",
  description: "Platform-wide creator analytics, collections oversight, and master ledger",
};

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#F5F7FA] dark:bg-[#0B0D13] text-[#1D1D20] dark:text-[#F4F5F8] font-sans selection:bg-violet-100 dark:selection:bg-violet-950/50 selection:text-violet-900 dark:selection:text-violet-200 transition-colors duration-150">
      <div className="flex min-h-screen">
        <Suspense fallback={<div className="hidden md:block w-20 bg-white dark:bg-[#11131A] h-screen border-r border-[#E5EAF1] dark:border-[#222736]" />}>
          <AdminSidebar />
        </Suspense>
        <main className="flex-1 min-w-0 overflow-y-auto pt-14 md:pt-0 bg-[#F5F7FA] dark:bg-[#0B0D13]">
          {children}
        </main>
      </div>
    </div>
  );
}
