import { useState } from "react";
import { Upload, FileText, CheckCircle, XCircle, AlertCircle, Sparkles, Briefcase } from "lucide-react";
import { motion } from "motion/react";

export type ResumeAnalysis = {
  score: number;
  strengths: string[];
  improvements: string[];
  missingSkills: string[];
  keywords: string[];
  projectRecommendations: string[];
};

export default function ResumeReviewPage() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.type === "application/pdf" || droppedFile.name.endsWith(".docx"))) {
      setFile(droppedFile);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const analyzeResume = async () => {
    if (!file) return;
    setIsAnalyzing(true);
    setError(null);
    setAnalysis(null);

    const formData = new FormData();
    formData.append("resume", file);
    const jd = jobDescription.trim();
    if (jd) {
      formData.append("jobDescription", jd);
    }

    try {
      const response = await fetch("/api/resume-review", {
        method: "POST",
        body: formData,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(typeof data.error === "string" ? data.error : "Analysis failed. Try again.");
        return;
      }
      if (!data.analysis) {
        setError("Unexpected response from server.");
        return;
      }
      setAnalysis(data.analysis as ResumeAnalysis);
    } catch {
      setError("Could not reach the server. Run npm run dev and try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return "bg-green-50 border-green-200";
    if (score >= 60) return "bg-yellow-50 border-yellow-200";
    return "bg-red-50 border-red-200";
  };

  const hasProjectIdeas = analysis && analysis.projectRecommendations.length > 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-3">Resume Review</h1>
        <p className="text-gray-600">
          Upload your resume for AI feedback. Add an optional job description to get tailored suggestions and project
          ideas for that role; leave it blank for a general review.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div>
          <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
            <h2 className="text-gray-900 mb-6">Upload Resume</h2>

            {!file ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
                  isDragging
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-300 hover:border-gray-400 bg-gray-50"
                }`}
              >
                <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-900 mb-2">Drop your resume here</p>
                <p className="text-gray-600 mb-4">or</p>
                <label className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg cursor-pointer transition-colors">
                  Browse Files
                  <input
                    type="file"
                    accept=".pdf,.docx"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
                <p className="text-gray-600 mt-4">Supported formats: PDF, DOCX</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <FileText className="w-10 h-10 text-green-600" />
                  <div className="flex-1">
                    <p className="text-gray-900">{file.name}</p>
                    <p className="text-gray-600">{(file.size / 1024).toFixed(2)} KB</p>
                  </div>
                  <button
                    onClick={() => {
                      setFile(null);
                      setAnalysis(null);
                      setError(null);
                    }}
                    className="text-red-600 hover:text-red-700 transition-colors"
                  >
                    Remove
                  </button>
                </div>

                <div>
                  <label htmlFor="job-description" className="flex items-center gap-2 text-gray-900 mb-2">
                    <Briefcase className="w-4 h-4 text-gray-500" />
                    Job description (optional)
                  </label>
                  <textarea
                    id="job-description"
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the full job description to tailor feedback and get project ideas for this role."
                    rows={6}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm resize-y min-h-[120px]"
                  />
                  <p className="text-gray-500 text-xs mt-1">
                    Long text is truncated server-side to limit API usage.
                  </p>
                </div>

                {error ? (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                    {error}
                  </div>
                ) : null}

                <button
                  onClick={analyzeResume}
                  disabled={isAnalyzing}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Analyze resume
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Tips */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mt-6">
            <h3 className="text-blue-900 mb-3">Tips for a Great Resume</h3>
            <ul className="space-y-2 text-blue-800">
              <li className="flex gap-2">
                <span>•</span>
                <span>Keep it concise (1-2 pages)</span>
              </li>
              <li className="flex gap-2">
                <span>•</span>
                <span>Use action verbs and quantify achievements</span>
              </li>
              <li className="flex gap-2">
                <span>•</span>
                <span>Paste the job description when you have one — you will get role-specific project ideas</span>
              </li>
              <li className="flex gap-2">
                <span>•</span>
                <span>Proofread for errors and formatting consistency</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Analysis Results */}
        <div>
          {analysis ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Score */}
              <div className={`bg-white rounded-xl border p-8 shadow-sm ${getScoreBgColor(analysis.score)}`}>
                <div className="text-center">
                  <p className="text-gray-600 mb-2">Resume Score</p>
                  <div className={`text-6xl mb-3 ${getScoreColor(analysis.score)}`}>
                    {analysis.score}
                  </div>
                  <p className="text-gray-700">
                    {analysis.score >= 80
                      ? "Excellent! Your resume is in great shape."
                      : analysis.score >= 60
                        ? "Good! A few improvements will make it even better."
                        : "Needs work. Follow the suggestions below."}
                  </p>
                </div>
              </div>

              {/* Strengths */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <h3 className="text-gray-900">Strengths</h3>
                </div>
                <ul className="space-y-2">
                  {analysis.strengths.map((strength, index) => (
                    <li key={index} className="flex gap-2 text-gray-700">
                      <span className="text-green-600">✓</span>
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Improvements */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                  <h3 className="text-gray-900">Suggested Improvements</h3>
                </div>
                <ul className="space-y-2">
                  {analysis.improvements.map((improvement, index) => (
                    <li key={index} className="flex gap-2 text-gray-700">
                      <span className="text-yellow-600">→</span>
                      <span>{improvement}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {hasProjectIdeas ? (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-gray-900">Project ideas for this role</h3>
                  </div>
                  <ul className="space-y-2">
                    {analysis.projectRecommendations.map((project, index) => (
                      <li key={index} className="flex gap-2 text-gray-700">
                        <span className="text-indigo-600 shrink-0">★</span>
                        <span>{project}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Missing Skills */}
              {analysis.missingSkills.length > 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <XCircle className="w-5 h-5 text-red-600" />
                    <h3 className="text-gray-900">Skills to highlight or add</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {analysis.missingSkills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 bg-red-50 text-red-600 rounded-full border border-red-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Keywords Found */}
              {analysis.keywords.length > 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                  <h3 className="text-gray-900 mb-4">Keywords</h3>
                  <div className="flex flex-wrap gap-2">
                    {analysis.keywords.map((keyword) => (
                      <span
                        key={keyword}
                        className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full border border-blue-200"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </motion.div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-12 shadow-sm text-center">
              <Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">
                Upload your resume and run analysis to see AI-powered feedback here. Add a job description for
                tailored project suggestions.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
