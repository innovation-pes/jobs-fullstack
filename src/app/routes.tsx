import { createBrowserRouter } from "react-router";
import LandingPage from "./pages/LandingPage";
import DashboardLayout from "./pages/DashboardLayout";
import JobsPage from "./pages/JobsPage";
import JobDetailsPage from "./pages/JobDetailsPage";
import ResumeReviewPage from "./pages/ResumeReviewPage";
import SavedJobsPage from "./pages/SavedJobsPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminLayout from "./pages/AdminLayout";
import AdminLinkedInJobsPage from "./pages/AdminLinkedInJobsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LandingPage,
  },
  {
    path: "/admin/login",
    Component: AdminLoginPage,
  },
  {
    path: "/admin",
    Component: AdminLayout,
    children: [{ index: true, Component: AdminLinkedInJobsPage }],
  },
  {
    path: "/dashboard",
    Component: DashboardLayout,
    children: [
      { index: true, Component: JobsPage },
      { path: "jobs/:id", Component: JobDetailsPage },
      { path: "resume-review", Component: ResumeReviewPage },
      { path: "saved-jobs", Component: SavedJobsPage },
    ],
  },
]);