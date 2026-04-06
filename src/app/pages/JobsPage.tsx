import { useState } from "react";
import FilterSidebar from "../components/FilterSidebar";
import JobCard from "../components/JobCard";
import DashboardInsights from "../components/DashboardInsights";
import { ChevronLeft, ChevronRight } from "lucide-react";

const WEBHOOK_URL = "http://localhost:5678/webhook-test/24954930-a97f-47ff-92e8-44de2ebe1947";

type DashboardFilters = {
  departments: string[];
  skills: string[];
  regions: string[];
  experienceLevels: string[];
  jobTypes: string[];
};

type Job = {
  id: number;
  title: string;
  company: string;
  location: string;
  type: string;
  experience: string;
  skills: string[];
  description: string;
  posted: string;
};

// Mock data
const mockJobs: Job[] = [
  {
    id: 1,
    title: "Software Engineer - Frontend",
    company: "Tech Innovations Inc",
    location: "Bangalore, India",
    type: "Full-time",
    experience: "Entry-level",
    skills: ["React", "TypeScript", "Tailwind CSS"],
    description: "We're looking for a passionate frontend developer to join our team and build amazing user experiences.",
    posted: "2 days ago",
  },
  {
    id: 2,
    title: "Data Analyst Intern",
    company: "DataCorp Solutions",
    location: "Remote",
    type: "Internship",
    experience: "Internship",
    skills: ["Python", "SQL", "Power BI"],
    description: "Join our data team to analyze business metrics and create insightful visualizations.",
    posted: "1 week ago",
  },
  {
    id: 3,
    title: "Machine Learning Engineer",
    company: "AI Ventures",
    location: "Hyderabad, India",
    type: "Full-time",
    experience: "Entry-level",
    skills: ["Python", "TensorFlow", "ML"],
    description: "Work on cutting-edge AI projects and develop machine learning models for real-world applications.",
    posted: "3 days ago",
  },
  {
    id: 4,
    title: "Backend Developer",
    company: "CloudTech Systems",
    location: "Pune, India",
    type: "Full-time",
    experience: "Entry-level",
    skills: ["Java", "Spring Boot", "AWS"],
    description: "Build scalable backend services and APIs for enterprise-level applications.",
    posted: "5 days ago",
  },
  {
    id: 5,
    title: "UI/UX Designer Intern",
    company: "Design Studio Pro",
    location: "Mumbai, India",
    type: "Internship",
    experience: "Internship",
    skills: ["Figma", "Adobe XD", "Prototyping"],
    description: "Create beautiful and intuitive user interfaces for web and mobile applications.",
    posted: "4 days ago",
  },
  {
    id: 6,
    title: "DevOps Engineer",
    company: "Infrastructure Labs",
    location: "Bangalore, India",
    type: "Full-time",
    experience: "Entry-level",
    skills: ["Docker", "Kubernetes", "Jenkins"],
    description: "Manage and optimize our CI/CD pipelines and cloud infrastructure.",
    posted: "1 week ago",
  },
  {
    id: 7,
    title: "Mobile App Developer",
    company: "AppMakers Inc",
    location: "Chennai, India",
    type: "Full-time",
    experience: "Entry-level",
    skills: ["React Native", "JavaScript", "Mobile Dev"],
    description: "Develop cross-platform mobile applications for iOS and Android.",
    posted: "6 days ago",
  },
  {
    id: 8,
    title: "Cybersecurity Analyst",
    company: "SecureNet Solutions",
    location: "Delhi, India",
    type: "Full-time",
    experience: "Entry-level",
    skills: ["Security", "Networking", "Ethical Hacking"],
    description: "Protect our systems and data from cyber threats and vulnerabilities.",
    posted: "2 days ago",
  },
];

export default function JobsPage() {
  const [filters, setFilters] = useState<DashboardFilters>({
    departments: [] as string[],
    skills: [] as string[],
    regions: [] as string[],
    experienceLevels: [] as string[],
    jobTypes: [] as string[],
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [webhookJobs, setWebhookJobs] = useState<Job[] | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [sendStatus, setSendStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const jobsPerPage = 6;

  // Filter jobs based on selected filters
  const filteredJobs = mockJobs.filter((job) => {
    if (filters.skills.length > 0 && !filters.skills.some((skill) => job.skills.includes(skill))) {
      return false;
    }
    if (filters.experienceLevels.length > 0 && !filters.experienceLevels.includes(job.experience)) {
      return false;
    }
    if (filters.jobTypes.length > 0 && !filters.jobTypes.includes(job.type)) {
      return false;
    }
    if (filters.regions.length > 0 && !filters.regions.some((region) => job.location.includes(region))) {
      return false;
    }
    return true;
  });

  const displayJobs = webhookJobs ?? filteredJobs;
  const totalPages = Math.max(1, Math.ceil(displayJobs.length / jobsPerPage));
  const startIndex = (currentPage - 1) * jobsPerPage;
  const paginatedJobs = displayJobs.slice(startIndex, startIndex + jobsPerPage);

  const handleFilterChange = (newFilters: DashboardFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const buildSelectedFiltersText = (selectedFilters: DashboardFilters) => {
    const lines = Object.entries(selectedFilters).map(([key, values]) => {
      const label = key.replace(/([A-Z])/g, " $1").replace(/^./, (char) => char.toUpperCase());
      const valueText = values.length > 0 ? values.join(", ") : "None";
      return `${label}: ${valueText}`;
    });
    return lines.join("\n");
  };

  const parseSkills = (value: unknown): string[] => {
    if (Array.isArray(value)) {
      return value.map((item) => String(item).trim()).filter(Boolean);
    }
    if (typeof value === "string") {
      return value
        .split(/[,\n/|]/)
        .map((item) => item.trim())
        .filter(Boolean);
    }
    return [];
  };

  const normalizeKey = (key: string) => key.toLowerCase().replace(/[\s_-]/g, "");

  const getStringField = (row: Record<string, unknown>, keys: string[], fallback = "") => {
    const normalizedRow: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(row)) {
      normalizedRow[normalizeKey(key)] = value;
    }

    for (const key of keys) {
      const value = normalizedRow[normalizeKey(key)];
      if (value !== undefined && value !== null && String(value).trim() !== "") {
        return String(value).trim();
      }
    }
    return fallback;
  };

  const normalizeRow = (row: Record<string, unknown>) => {
    const nestedJson = row.json;
    if (nestedJson && typeof nestedJson === "object" && !Array.isArray(nestedJson)) {
      return nestedJson as Record<string, unknown>;
    }
    return row;
  };

  const toJob = (row: Record<string, unknown>, index: number): Job => {
    const safeRow = normalizeRow(row);
    const idRaw = getStringField(safeRow, ["id", "jobId", "ID"], "");
    const numericId = Number(idRaw);
    const id = Number.isFinite(numericId) ? numericId : Date.now() + index;

    return {
      id,
      title: getStringField(safeRow, ["title", "jobTitle", "role", "position"], `Job ${index + 1}`),
      company: getStringField(safeRow, ["company", "companyName", "organization"], "Unknown Company"),
      location: getStringField(safeRow, ["location", "city", "region"], "Not specified"),
      type: getStringField(safeRow, ["type", "jobType", "employmentType"], "Not specified"),
      experience: getStringField(safeRow, ["experience", "experienceLevel", "level"], "Not specified"),
      skills: parseSkills(
        getStringField(safeRow, ["skills", "skillset", "requiredSkills", "required_skills"], ""),
      ),
      description: getStringField(
        safeRow,
        ["description", "jobDescription", "summary"],
        "No description provided.",
      ),
      posted: getStringField(safeRow, ["posted", "postedAt", "date", "createdAt"], "Recently"),
    };
  };

  const extractJobRows = (payload: unknown): Record<string, unknown>[] => {
    if (Array.isArray(payload)) {
      return payload.filter((item): item is Record<string, unknown> => !!item && typeof item === "object");
    }
    if (payload && typeof payload === "object") {
      const objectPayload = payload as Record<string, unknown>;
      const candidate = objectPayload.jobs ?? objectPayload.data ?? objectPayload.items ?? objectPayload.rows;
      if (Array.isArray(candidate)) {
        return candidate.filter(
          (item): item is Record<string, unknown> => !!item && typeof item === "object",
        );
      }
      if (Array.isArray(objectPayload.results)) {
        return objectPayload.results.filter(
          (item): item is Record<string, unknown> => !!item && typeof item === "object",
        );
      }
    }
    return [];
  };

  const handleSendFiltersToWebhook = async () => {
    setIsSending(true);
    setSendStatus(null);

    const text = buildSelectedFiltersText(filters);

    try {
      const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          filters,
          matchingJobs: filteredJobs.length,
          sentAt: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`Webhook failed with status ${response.status}`);
      }

      const data = (await response.json()) as unknown;
      const rows = extractJobRows(data);
      const jobsFromWebhook = rows.map(toJob);
      setWebhookJobs(jobsFromWebhook);
      setCurrentPage(1);

      setSendStatus({
        type: "success",
        message: `Received ${jobsFromWebhook.length} job${jobsFromWebhook.length === 1 ? "" : "s"} from n8n.`,
      });
    } catch (error) {
      setSendStatus({
        type: "error",
        message:
          error instanceof Error
            ? `Could not send filters: ${error.message}`
            : "Could not send filters to webhook.",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Dashboard Insights */}
      <DashboardInsights totalJobs={displayJobs.length} matchingJobs={displayJobs.length} />

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row gap-8 mt-8">
        {/* Sidebar */}
        <aside className="w-full lg:w-80 flex-shrink-0">
          <FilterSidebar filters={filters} onFilterChange={handleFilterChange} />
        </aside>

        {/* Job Listings */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-gray-900">
              {displayJobs.length} Job{displayJobs.length !== 1 ? "s" : ""} Found
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleSendFiltersToWebhook}
                disabled={isSending}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {isSending ? "Sending..." : "Send Filters & Fetch Jobs"}
              </button>
              <div className="text-gray-600">
                Page {currentPage} of {totalPages}
              </div>
            </div>
          </div>

          {sendStatus && (
            <div
              className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
                sendStatus.type === "success"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {sendStatus.message}
            </div>
          )}

          <div className="space-y-4">
            {paginatedJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    currentPage === page
                      ? "bg-blue-600 text-white"
                      : "border border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
