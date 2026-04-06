import { X, Filter } from "lucide-react";

interface FilterSidebarProps {
  filters: {
    departments: string[];
    skills: string[];
    regions: string[];
    experienceLevels: string[];
    jobTypes: string[];
  };
  onFilterChange: (filters: FilterSidebarProps["filters"]) => void;
}

export default function FilterSidebar({ filters, onFilterChange }: FilterSidebarProps) {
  const departments = ["Computer Science", "Electronics", "Mechanical", "Civil", "Information Science"];
  const skills = ["React", "Python", "Java", "ML", "JavaScript", "TypeScript", "AWS", "Docker", "SQL"];
  const regions = ["Bangalore", "Mumbai", "Delhi", "Hyderabad", "Pune", "Chennai", "Remote"];
  const experienceLevels = ["Internship", "Entry-level", "Mid-level"];
  const jobTypes = ["Full-time", "Part-time", "Internship", "Contract"];

  const handleCheckboxChange = (category: keyof typeof filters, value: string) => {
    const currentValues = filters[category];
    const newValues = currentValues.includes(value)
      ? currentValues.filter((v) => v !== value)
      : [...currentValues, value];

    onFilterChange({
      ...filters,
      [category]: newValues,
    });
  };

  const clearAllFilters = () => {
    onFilterChange({
      departments: [],
      skills: [],
      regions: [],
      experienceLevels: [],
      jobTypes: [],
    });
  };

  const hasActiveFilters = Object.values(filters).some((arr) => arr.length > 0);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-24">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-700" />
          <h3 className="text-gray-900">Filters</h3>
        </div>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-red-600 hover:text-red-700 flex items-center gap-1 transition-colors text-sm"
          >
            <X className="w-4 h-4" />
            Clear
          </button>
        )}
      </div>

      <div className="space-y-6 max-h-[calc(100vh-250px)] overflow-y-auto pr-2">
        {/* Department */}
        <div>
          <h4 className="text-gray-900 mb-3 text-sm">Department</h4>
          <div className="space-y-2.5">
            {departments.map((dept) => (
              <label key={dept} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.departments.includes(dept)}
                  onChange={() => handleCheckboxChange("departments", dept)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                />
                <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                  {dept}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-200"></div>

        {/* Skills */}
        <div>
          <h4 className="text-gray-900 mb-3 text-sm">Skills</h4>
          <div className="space-y-2.5">
            {skills.map((skill) => (
              <label key={skill} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.skills.includes(skill)}
                  onChange={() => handleCheckboxChange("skills", skill)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                />
                <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                  {skill}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-200"></div>

        {/* Region */}
        <div>
          <h4 className="text-gray-900 mb-3 text-sm">Location</h4>
          <div className="space-y-2.5">
            {regions.map((region) => (
              <label key={region} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.regions.includes(region)}
                  onChange={() => handleCheckboxChange("regions", region)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                />
                <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                  {region}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-200"></div>

        {/* Experience Level */}
        <div>
          <h4 className="text-gray-900 mb-3 text-sm">Experience Level</h4>
          <div className="space-y-2.5">
            {experienceLevels.map((level) => (
              <label key={level} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.experienceLevels.includes(level)}
                  onChange={() => handleCheckboxChange("experienceLevels", level)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                />
                <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                  {level}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-200"></div>

        {/* Job Type */}
        <div>
          <h4 className="text-gray-900 mb-3 text-sm">Job Type</h4>
          <div className="space-y-2.5">
            {jobTypes.map((type) => (
              <label key={type} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.jobTypes.includes(type)}
                  onChange={() => handleCheckboxChange("jobTypes", type)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                />
                <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                  {type}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}