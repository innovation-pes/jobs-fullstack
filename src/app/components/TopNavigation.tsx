import { NavLink, useNavigate } from "react-router";
import { Search, Briefcase, FileText, Bookmark, ArrowLeft } from "lucide-react";
import { useState } from "react";
// Logo: add public/assets/logo.png (or keep logo.svg placeholder)
const logoImage = "/assets/logo.png";

export default function TopNavigation() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Navigate to jobs page with search query
    navigate(`/dashboard?search=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Back Button */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
              title="Back to Home"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <NavLink to="/dashboard" className="flex items-center gap-3">
              <img src={logoImage} alt="PESITM" className="h-12 w-auto" />
            </NavLink>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center gap-1 ml-4">
              <NavLink
                to="/dashboard"
                end
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    isActive
                      ? "text-blue-600 bg-blue-50"
                      : "text-gray-700 hover:text-blue-600 hover:bg-gray-50"
                  }`
                }
              >
                <Briefcase className="w-4 h-4" />
                <span>Jobs</span>
              </NavLink>

              <NavLink
                to="/dashboard/resume-review"
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    isActive
                      ? "text-blue-600 bg-blue-50"
                      : "text-gray-700 hover:text-blue-600 hover:bg-gray-50"
                  }`
                }
              >
                <FileText className="w-4 h-4" />
                <span>Resume Review</span>
              </NavLink>

              <NavLink
                to="/dashboard/saved-jobs"
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    isActive
                      ? "text-blue-600 bg-blue-50"
                      : "text-gray-700 hover:text-blue-600 hover:bg-gray-50"
                  }`
                }
              >
                <Bookmark className="w-4 h-4" />
                <span>Saved Jobs</span>
              </NavLink>
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-8 hidden lg:block">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search jobs, companies, keywords..."
                className="w-full pl-12 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              />
            </div>
          </form>
        </div>
      </div>
    </nav>
  );
}