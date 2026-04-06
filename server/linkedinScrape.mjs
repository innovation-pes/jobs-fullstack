/**
 * Builds a LinkedIn Jobs search URL. Headless scraping often hits sign-in walls.
 * For production, prefer LinkedIn-approved APIs or manual export workflows.
 */

const TARGET_COUNT = 50;

export function buildLinkedInJobsUrl(location, experience) {
  const loc = String(location || "").trim();
  const params = new URLSearchParams();
  if (loc) params.set("location", loc);
  if (experience === "internship") {
    params.set("keywords", "intern");
    params.set("f_E", "1");
  } else {
    params.set("keywords", "");
    params.set("f_E", "2");
  }
  params.set("position", "1");
  params.set("pageNum", "0");
  return `https://www.linkedin.com/jobs/search/?${params.toString()}`;
}

export async function scrapeLinkedInJobs(location, experience) {
  const searchUrl = buildLinkedInJobsUrl(location, experience);
  let browser;
  try {
    const puppeteer = await import("puppeteer");
    browser = await puppeteer.default.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    );

    const collected = new Map();

    async function scrapeVisible() {
      return page.evaluate(() => {
        function canonLink(href) {
          if (!href) return "";
          try {
            const u = new URL(href);
            const m = u.pathname.match(/\/jobs\/view\/(\d+)/);
            if (m) return `https://www.linkedin.com/jobs/view/${m[1]}/`;
            return href.split("?")[0];
          } catch {
            return href;
          }
        }

        const rows = [];
        const anchors = document.querySelectorAll('a[href*="/jobs/view/"]');
        anchors.forEach((a) => {
          const href = a.href || "";
          const m = href.match(/\/jobs\/view\/(\d+)/);
          if (!m) return;
          const id = m[1];
          let title = (a.textContent || "").replace(/\s+/g, " ").trim();
          if (!title || title.length < 2) {
            const span = a.querySelector("span");
            if (span) title = (span.textContent || "").replace(/\s+/g, " ").trim();
          }
          let company = "";
          let jobLocation = "";
          let listedTime = "";
          let workplaceType = "";
          const card = a.closest(
            ".job-card-container, .job-card-job-posting-card-wrapper, li[class*='jobs-search-results'], li.occludable-update",
          );
          if (card) {
            const h3 = card.querySelector("h3");
            if (h3 && !title) title = (h3.textContent || "").replace(/\s+/g, " ").trim();
            const h4 = card.querySelector("h4");
            if (h4) company = (h4.textContent || "").replace(/\s+/g, " ").trim();
            const metas = card.querySelectorAll(
              ".job-card-container__metadata-item, span.job-card-container__footer-item, .artdeco-entity-lockup__caption",
            );
            metas.forEach((el, idx) => {
              const t = (el.textContent || "").replace(/\s+/g, " ").trim();
              if (!t) return;
              if (!company && idx === 0 && !t.match(/\d+\s*(day|week|month|hour)/i)) company = t;
              else if (t.match(/\d+\s*(day|week|month|hour)|ago/i)) listedTime = t;
              else if (/remote|hybrid|on-?site/i.test(t)) workplaceType = t;
              else if (!jobLocation && t.length < 80) jobLocation = t;
            });
            if (!jobLocation) {
              const locEl = card.querySelector("[class*='location'], .job-card-container__metadata-wrapper span");
              if (locEl) jobLocation = (locEl.textContent || "").replace(/\s+/g, " ").trim();
            }
          }
          if (title && id) {
            rows.push({
              id,
              title,
              company: company || "—",
              location: jobLocation || "—",
              link: canonLink(href),
              listedTime: listedTime || "—",
              workplaceType: workplaceType || "—",
            });
          }
        });
        return rows;
      });
    }

    const listingUrl = new URL(searchUrl);

    for (let start = 0; collected.size < TARGET_COUNT && start <= 50; start += 25) {
      listingUrl.searchParams.set("start", String(start));
      await page.goto(listingUrl.toString(), { waitUntil: "domcontentloaded", timeout: 90000 });
      await new Promise((r) => setTimeout(r, 4000));

      for (let scroll = 0; scroll < 8 && collected.size < TARGET_COUNT; scroll++) {
        const batch = await scrapeVisible();
        for (const j of batch) {
          if (!collected.has(j.id)) collected.set(j.id, j);
          if (collected.size >= TARGET_COUNT) break;
        }
        await page.evaluate(() => window.scrollBy(0, Math.floor(window.innerHeight * 0.85)));
        await new Promise((r) => setTimeout(r, 1200));
      }
      if (collected.size >= TARGET_COUNT) break;
    }

    const jobs = [...collected.values()].slice(0, TARGET_COUNT);

    const wallHint = await page.evaluate(() => {
      const t = document.body?.innerText?.slice(0, 2000) || "";
      if (/sign in to view/i.test(t) || /join linkedin/i.test(t)) return "login_wall";
      if (/verify you are human|captcha/i.test(t)) return "captcha";
      return null;
    });

    let warning;
    if (jobs.length === 0 && wallHint === "login_wall") {
      warning =
        "LinkedIn did not return job listings (often a sign-in wall in headless mode). Open the search URL in a logged-in browser, or use an approved data integration for production.";
    } else if (jobs.length === 0 && wallHint === "captcha") {
      warning = "LinkedIn may be showing a verification challenge. Try again later or open the URL manually.";
    } else if (jobs.length === 0) {
      warning =
        "No job cards were parsed (layout change or empty results). Use the link below on LinkedIn.";
    } else if (jobs.length < TARGET_COUNT) {
      warning = `Collected ${jobs.length} roles (target ${TARGET_COUNT}).`;
    }

    return { searchUrl: buildLinkedInJobsUrl(location, experience), jobs, warning };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return {
      searchUrl,
      jobs: [],
      warning: null,
      error: `Scrape failed: ${message}`,
    };
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}
