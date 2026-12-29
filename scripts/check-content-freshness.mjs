import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import library from "../src/_data/library.js";

const paper = library.artifacts.relationshipUnitPaper;
const enrollment = library.programs.facilitatedRoundtable.enrollment;
const today = process.argv.find(x => x.startsWith("--as-of="))?.slice(8) || new Date().toISOString().slice(0, 10);
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const isoDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value || "") && !Number.isNaN(Date.parse(value));
check(isoDate(paper.releaseISO) && paper.releaseISO <= today, "Paper release date must identify an actual published revision.");
check(isoDate(paper.reviewBy) && paper.reviewBy >= paper.releaseISO, "Paper needs an explicit review deadline.");
check(/^\/assets\/documents\/.+\.pdf$/.test(paper.pdfHref), "Paper must be served as a public site PDF, not a private Drive link.");
const pdf = await readFile("src" + paper.pdfHref);
check(pdf.subarray(0, 5).toString() === "%PDF-", "Public paper asset is not a PDF.");
check(createHash("sha256").update(pdf).digest("hex") === paper.releaseSHA256, "Paper PDF differs from the reviewed release; update release metadata only after review.");
if (process.argv.includes("--review")) check(paper.reviewBy >= today, "Working paper review is overdue. Reconcile the canonical manuscript with the public release.");
check(enrollment && ["interest-only", "scheduled"].includes(enrollment.mode), "Roundtable enrollment needs an explicit status.");
if (enrollment?.mode === "scheduled") check(isoDate(enrollment.expiresAt) && enrollment.expiresAt >= today, "Roundtable recruitment has expired. Switch to interest-only or approve a new date.");
if (enrollment?.mode === "interest-only") {
  const paths = ["src/mental-health/index.njk", "src/mental-health/roundtable/index.njk", "src/mental-health/roundtable/interest/index.njk", "src/mental-health/roundtable/thanks/index.njk", "src/assets/js/roundtable-invitation.js"];
  for (const path of paths) {
    const source = await readFile(path, "utf8");
    const decoded = source.replace(/%20/gi, " ").replace(/%2C/gi, ",");
    check(!/September (?:9|10)\b|September roundtable|hii-clinician-roundtable-invitation\.webp/i.test(decoded), path + ": expired invitation or registration date resurfaced.");
    check(!/\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}\s*(?:,\s*)?(?:20\d\d)\b/i.test(decoded), path + ": dated invitation cannot appear while enrollment is interest-only.");
  }
}
for (const path of ["src/relationships/index.njk", "src/relationship-as-unit-of-analysis/index.njk", "relationship-as-unit-of-analysis.html", "publications.html"]) {
  const source = await readFile(path, "utf8");
  check(!/docs\.google\.com\/document|drive\.google\.com\/file/.test(source), path + ": private or unverified source-document link must not be used for the public paper.");
}
if (errors.length) { for (const error of errors) console.error("CONTENT: " + error); process.exitCode = 1; }
else console.log("Content freshness: verified approved paper bytes, release metadata, and active invitation status.");
