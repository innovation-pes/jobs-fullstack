import { useNavigate } from "react-router";
import { MapPin, Clock, Briefcase, Bookmark, Building2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  type: string;
  experience: string;
  skills: string[];
  description: string;
  posted: string;
}

interface JobCardProps {
  job: Job;
}

export default function JobCard({ job }: JobCardProps) {
  const navigate = useNavigate();
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSaved(!isSaved);
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg hover:border-blue-200 transition-all cursor-pointer"
      onClick={() => navigate(`/dashboard/jobs/${job.id}`)}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-4 mb-4">
            {/* Company Logo Placeholder */}
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Building2 className="w-6 h-6 text-white" />
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-gray-900 mb-1 truncate">{job.title}</h3>
              <p className="text-blue-600 mb-3">{job.company}</p>

              <div className="flex flex-wrap gap-x-4 gap-y-2 text-gray-600">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm">{job.location}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm">{job.type}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm">{job.posted}</span>
                </div>
              </div>
            </div>
          </div>

          <p className="text-gray-600 mb-4 line-clamp-2 text-sm leading-relaxed">{job.description}</p>

          <div className="flex flex-wrap gap-2 mb-4">
            {job.skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="px-3 py-1 bg-blue-50 text-blue-700 rounded-md text-sm border border-blue-100"
              >
                {skill}
              </span>
            ))}
            {job.skills.length > 4 && (
              <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-md text-sm">
                +{job.skills.length - 4} more
              </span>
            )}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <span className="px-3 py-1 bg-green-50 text-green-700 rounded-md text-sm border border-green-200">
              {job.experience}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/dashboard/jobs/${job.id}`);
              }}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
            >
              View Details →
            </button>
          </div>
        </div>

        <button
          onClick={handleSave}
          className={`p-2 rounded-lg transition-all flex-shrink-0 ${
            isSaved
              ? "bg-red-50 text-red-600 hover:bg-red-100"
              : "bg-gray-50 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          }`}
        >
          <Bookmark className={`w-5 h-5 ${isSaved ? "fill-current" : ""}`} />
        </button>
      </div>
    </motion.div>
  );
}