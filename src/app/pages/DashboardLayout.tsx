import { Outlet } from "react-router";
import TopNavigation from "../components/TopNavigation";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <TopNavigation />
      <main className="pt-16">
        <Outlet />
      </main>
    </div>
  );
}
