import { Suspense } from "react";
import AdminDashboardClient from "./AdminDashboardClient";

function DashboardFallback() {
  return (
    <div role="status" aria-label="Loading admin dashboard" className="grid min-h-screen place-items-center">
      <span className="h-8 w-8 animate-spin rounded-full border-4 border-line border-t-river" />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <AdminDashboardClient />
    </Suspense>
  );
}
