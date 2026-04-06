import { useParams, useNavigate } from "react-router";
import { ArrowLeft, MapPin, Briefcase, Clock, ExternalLink, Bookmark, Share2 } from "lucide-react";
import { useState } from "react";
import { motion } from "motion/react";

// Mock job data
const mockJobDetails = {
  1: {
    id: 1,
    title: "Software Engineer - Frontend",
    company: "Tech Innovations Inc",
    location: "Bangalore, India",
    type: "Full-time",
    experience: "Entry-level",
    salary: "₹6-8 LPA",
    skills: ["React", "TypeScript", "Tailwind CSS", "Redux", "REST APIs"],
    description: `We're looking for a passionate frontend developer to join our team and build amazing user experiences. You'll work on cutting-edge web applications using modern technologies.`,
    responsibilities: [
      "Develop responsive and intuitive user interfaces using React and TypeScript",
      "Collaborate with designers and backend engineers to implement new features",
      "Write clean, maintainable, and well-documented code",
      "Optimize application performance and ensure cross-browser compatibility",
      "Participate in code reviews and contribute to team knowledge sharing",
    ],
    requirements: [
      "Bachelor's degree in Computer Science or related field",
      "Strong understanding of React and modern JavaScript/TypeScript",
      "Experience with CSS frameworks like Tailwind CSS",
      "Knowledge of Git and version control",
      "Good problem-solving and communication skills",
    ],
    benefits: [
      "Competitive salary and performance bonuses",
      "Health insurance for you and your family",
      "Flexible work hours and hybrid work options",
      "Learning and development opportunities",
      "Friendly and collaborative work environment",
    ],
    posted: "2 days ago",
    applicationLink: "https://example.com/apply",
    matchScore: 85,
  },
};

export default function JobDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isSaved, setIsSaved] = useState(false);

  const job = mockJobDetails[Number(id) as keyof typeof mockJobDetails] || mockJobDetails[1];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate("/dashboard")}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Jobs
      </button>

      {/* Main Content */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="p-8 border-b border-gray-200">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-gray-900 mb-3">{job.title}</h1>
              <p className="text-blue-600 mb-4">{job.company}</p>

              <div className="flex flex-wrap gap-4 text-gray-600">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  <span>{job.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5" />
                  <span>{job.type}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  <span>Posted {job.posted}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSaved(!isSaved)}
                className={`p-3 rounded-lg transition-colors ${
                  isSaved
                    ? "bg-red-50 text-red-600 hover:bg-red-100"
                    : "bg-gray-50 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                }`}
              >
                <Bookmark className={`w-5 h-5 ${isSaved ? "fill-current" : ""}`} />
              </button>
              <button className="p-3 bg-gray-50 text-gray-400 hover:bg-gray-100 hover:text-gray-600 rounded-lg transition-colors">
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Skills */}
          <div className="flex flex-wrap gap-2 mb-6">
            {job.skills.map((skill) => (
              <span key={skill} className="px-4 py-2 bg-blue-50 text-blue-600 rounded-full border border-blue-200">
                {skill}
              </span>
            ))}
          </div>

          {/* Match Score */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-lg"
          >
            <div className="relative w-12 h-12">
              <svg className="w-12 h-12 transform -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="#e5e7eb"
                  strokeWidth="4"
                  fill="none"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="#10b981"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray={`${job.matchScore * 1.26} 126`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-green-700">
                {job.matchScore}%
              </div>
            </div>
            <div>
              <p className="text-green-700">Match Score</p>
              <p className="text-green-600">Great fit for your profile!</p>
            </div>
          </motion.div>
        </div>

        {/* Details */}
        <div className="p-8 space-y-8">
          {/* Description */}
          <div>
            <h2 className="text-gray-900 mb-4">About the Role</h2>
            <p className="text-gray-700 leading-relaxed">{job.description}</p>
          </div>

          {/* Responsibilities */}
          <div>
            <h3 className="text-gray-900 mb-4">Key Responsibilities</h3>
            <ul className="space-y-3">
              {job.responsibilities.map((item, index) => (
                <li key={index} className="flex gap-3 text-gray-700">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Requirements */}
          <div>
            <h3 className="text-gray-900 mb-4">Requirements</h3>
            <ul className="space-y-3">
              {job.requirements.map((item, index) => (
                <li key={index} className="flex gap-3 text-gray-700">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Benefits */}
          <div>
            <h3 className="text-gray-900 mb-4">Benefits</h3>
            <ul className="space-y-3">
              {job.benefits.map((item, index) => (
                <li key={index} className="flex gap-3 text-gray-700">
                  <span className="text-green-600 mt-1">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Salary */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-gray-700">Salary Range</p>
            <p className="text-blue-600">{job.salary}</p>
          </div>
        </div>

        {/* Apply Button */}
        <div className="p-8 bg-gray-50 border-t border-gray-200">
          <button
            onClick={() => window.open(job.applicationLink, "_blank")}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            Apply Now
            <ExternalLink className="w-5 h-5" />
          </button>
          <p className="text-gray-600 text-center mt-3">
            You'll be redirected to the company's application page
          </p>
        </div>
      </div>
    </div>
  );
}
