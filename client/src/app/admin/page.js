import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser, serverFetch } from "@/lib/serverApi";
import AdminDashboardClient from "./AdminDashboardClient";

export const metadata = {
  title: "Superadmin Portal - Superchat Nepal",
  description: "Platform-wide creator analytics and master transaction ledger",
};

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (String(user.role || "").toLowerCase() !== "admin") {
    redirect("/dashboard");
  }

  // Fetch initial data independently so a single failed endpoint does not
  // crash the whole dashboard or silently look like real zero values.
  const results = await Promise.allSettled([
    serverFetch("/api/admin/stats"),
    serverFetch("/api/admin/creators"),
    serverFetch("/api/admin/donations"),
  ]);

  const failedSections = [];
  const readResult = async (result, section, fallback, validate) => {
    if (result.status !== "fulfilled" || !result.value.ok) {
      failedSections.push(section);
      return fallback;
    }

    try {
      const data = await result.value.json();
      if (validate && !validate(data)) throw new Error("Invalid response");
      return data;
    } catch {
      failedSections.push(section);
      return fallback;
    }
  };

  const [stats, creators, donations] = await Promise.all([
    readResult(results[0], "platform statistics", null, (data) => data && typeof data === "object" && !Array.isArray(data)),
    readResult(results[1], "creator directory", [], Array.isArray),
    readResult(results[2], "transaction ledger", [], Array.isArray),
  ]);
  const initialDataError = failedSections.length
    ? `Some admin data could not be loaded: ${failedSections.join(", ")}. Check the API and database connection, then retry.`
    : "";

  return (
    <Suspense
      fallback={
        <div className="p-8 flex items-center justify-center min-h-[50vh]">
          <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AdminDashboardClient
        user={user}
        initialStats={stats}
        initialCreators={creators}
        initialDonations={donations}
        initialDataError={initialDataError}
      />
    </Suspense>
  );
}
