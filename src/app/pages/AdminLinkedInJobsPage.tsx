import { useState } from "react";
import { ExternalLink, Search, Loader2 } from "lucide-react";

type JobRow = {
  id: string;
  title: string;
  company: string;
  location: string;
  link: string;
  listedTime: string;
  workplaceType: string;
};

export default function AdminLinkedInJobsPage() {
  const [location, setLocation] = useState("");
  const [experience, setExperience] = useState<"entry" | "internship">("entry");
  const [searchUrl, setSearchUrl] = useState<string | null>(null);
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [warning, setWarning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingUrl, setLoadingUrl] = useState(false);
  const [loadingScrape, setLoadingScrape] = useState(false);

  const openLinkedIn = async () => {
    setError(null);
    setWarning(null);
    if (!location.trim()) {
      setError("Enter a location first.");
      return;
    }
    setLoadingUrl(true);
    try {
      const q = new URLSearchParams({ location: location.trim(), experience });
      const res = await fetch(`/api/admin/linkedin-search-url?${q}`, { credentials: "include" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Could not build URL");
        return;
      }
      const url = data.url as string;
      setSearchUrl(url);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      setError("Request failed.");
    } finally {
      setLoadingUrl(false);
    }
  };

  const runScrape = async () => {
    setError(null);
    setWarning(null);
    setJobs([]);
    if (!location.trim()) {
      setError("Enter a location first.");
      return;
    }
    setLoadingScrape(true);
    try {
      const res = await fetch("/api/admin/scrape-linkedin-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ location: location.trim(), experience }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Scrape failed");
        return;
      }
      if (typeof data.searchUrl === "string") setSearchUrl(data.searchUrl);
      setJobs(Array.isArray(data.jobs) ? data.jobs : []);
      if (typeof data.warning === "string" && data.warning) setWarning(data.warning);
      if (typeof data.error === "string" && data.error) setError(data.error);
    } catch {
      setError("Scrape request failed (timeout or network).");
    } finally {
      setLoadingScrape(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">LinkedIn job search</h1>
        <p className="text-gray-600 text-sm max-w-3xl">
          Set location and experience level. Open LinkedIn in a new tab with the matching search, or run a server scrape
          (up to 50 listings). Automated scraping is fragile and may conflict with LinkedIn&apos;s terms—use for internal
          tooling only; plan on Sheets export or an approved API later.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="loc" className="block text-sm font-medium text-gray-700 mb-1">
              Location
            </label>
            <input
              id="loc"
              type="text"
              placeholder="e.g. Bengaluru, India"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="exp" className="block text-sm font-medium text-gray-700 mb-1">
              Experience focus
            </label>
            <select
              id="exp"
              value={experience}
              onChange={(e) => setExperience(e.target.value as "entry" | "internship")}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="entry">Entry level (LinkedIn filter f_E=2)</option>
              <option value="internship">Internships (keyword + f_E=1)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={openLinkedIn}
            disabled={loadingUrl}
            className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
          >
            {loadingUrl ? <Loader2 className="w-4 h-4 animate-spin" /> : <ExternalLink className="w-4 h-4" />}
            Open LinkedIn search
          </button>
          <button
            type="button"
            onClick={runScrape}
            disabled={loadingScrape}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
          >
            {loadingScrape ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Scrape up to 50 jobs
          </button>
        </div>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {warning ? <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">{warning}</p> : null}
        {searchUrl ? (
          <p className="text-xs text-gray-500 break-all">
            Search URL:{" "}
            <a href={searchUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
              {searchUrl}
            </a>
          </p>
        ) : null}
      </div>

      {jobs.length > 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">Results ({jobs.length})</h2>
            <p className="text-xs text-gray-500 mt-1">Raw list for now—formatting / Google Sheets integration can come next.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-700 border-b border-gray-200">
                <tr>
                  <th className="px-3 py-2 font-medium w-10">#</th>
                  <th className="px-3 py-2 font-medium">Title</th>
                  <th className="px-3 py-2 font-medium">Company</th>
                  <th className="px-3 py-2 font-medium">Location</th>
                  <th className="px-3 py-2 font-medium">Workplace</th>
                  <th className="px-3 py-2 font-medium">Listed</th>
                  <th className="px-3 py-2 font-medium">Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {jobs.map((j, i) => (
                  <tr key={j.id} className="hover:bg-gray-50/80">
                    <td className="px-3 py-2 text-gray-500">{i + 1}</td>
                    <td className="px-3 py-2 text-gray-900 max-w-[200px]">{j.title}</td>
                    <td className="px-3 py-2 text-gray-700 max-w-[140px]">{j.company}</td>
                    <td className="px-3 py-2 text-gray-600 max-w-[140px]">{j.location}</td>
                    <td className="px-3 py-2 text-gray-600 max-w-[100px]">{j.workplaceType}</td>
                    <td className="px-3 py-2 text-gray-500 whitespace-nowrap">{j.listedTime}</td>
                    <td className="px-3 py-2">
                      <a
                        href={j.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline whitespace-nowrap"
                      >
                        View
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
