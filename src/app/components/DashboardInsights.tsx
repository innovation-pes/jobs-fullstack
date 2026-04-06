import { Briefcase, Target, TrendingUp } from "lucide-react";

interface DashboardInsightsProps {
  totalJobs: number;
  matchingJobs: number;
}

export default function DashboardInsights({ totalJobs, matchingJobs }: DashboardInsightsProps) {
  const trendingSkills = ["React", "Python", "ML", "AWS", "TypeScript"];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {/* Total Jobs */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-blue-50 rounded-lg">
            <Briefcase className="w-6 h-6 text-blue-600" />
          </div>
          <div className="text-right">
            <p className="text-3xl text-gray-900 mb-1">{totalJobs}</p>
            <p className="text-sm text-gray-600">Total Jobs</p>
          </div>
        </div>
        <div className="text-xs text-gray-500">Available opportunities</div>
      </div>

      {/* Matching Jobs */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-green-50 rounded-lg">
            <Target className="w-6 h-6 text-green-600" />
          </div>
          <div className="text-right">
            <p className="text-3xl text-gray-900 mb-1">{matchingJobs}</p>
            <p className="text-sm text-gray-600">Matching</p>
          </div>
        </div>
        <div className="text-xs text-gray-500">Based on your filters</div>
      </div>

      {/* Trending Skills */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-red-50 rounded-lg">
            <TrendingUp className="w-6 h-6 text-red-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-600 mb-2">Trending Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {trendingSkills.slice(0, 3).map((skill) => (
                <span key={skill} className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="text-xs text-gray-500">Most in-demand</div>
      </div>
    </div>
  );
}