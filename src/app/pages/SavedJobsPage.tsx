import { Bookmark } from "lucide-react";

export default function SavedJobsPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-3">Saved Jobs</h1>
        <p className="text-gray-600">View and manage your saved job opportunities.</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-12 shadow-sm text-center">
        <Bookmark className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-gray-900 mb-2">No Saved Jobs Yet</h2>
        <p className="text-gray-600 mb-6">
          Start saving jobs you're interested in by clicking the bookmark icon on job cards.
        </p>
        <button
          onClick={() => (window.location.href = "/dashboard")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg transition-colors"
        >
          Browse Jobs
        </button>
      </div>
    </div>
  );
}
