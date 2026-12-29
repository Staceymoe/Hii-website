import { createHash } from "node:crypto";
import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { inflateSync } from "node:zlib";

const root = process.cwd();
const output = path.join(root, "_site");
const failures = [];
const pass = (message) => console.log(`✓ ${message}`);
const fail = (message) => failures.push(message);
const read = (relativePath) => readFile(path.join(root, relativePath));
const sha = (content) => createHash("sha256").update(content).digest("hex");

const assertPng = (content, expectedWidth, expectedHeight, label) => {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (content.length < 33 || !content.subarray(0, 8).equals(signature)) {
    fail(`${label} is not a valid PNG`);
    return;
  }

  let offset = 8;
  let width;
  let height;
  let bitDepth;
  let colorType;
  let interlace;
  let sawIend = false;
  const idat = [];

  while (offset + 12 <= content.length) {
    const length = content.readUInt32BE(offset);
    const type = content.toString("ascii", offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    const chunkEnd = dataEnd + 4;
    if (chunkEnd > content.length) {
      fail(`${label} contains a truncated ${type || "unknown"} chunk`);
      return;
    }
    if (type === "IHDR") {
      width = content.readUInt32BE(dataStart);
      height = content.readUInt32BE(dataStart + 4);
      bitDepth = content[dataStart + 8];
      colorType = content[dataStart + 9];
      interlace = content[dataStart + 12];
    } else if (type === "IDAT") {
      idat.push(content.subarray(dataStart, dataEnd));
    } else if (type === "IEND") {
      sawIend = true;
      offset = chunkEnd;
      break;
    }
    offset = chunkEnd;
  }

  if (!sawIend || offset !== content.length || width !== expectedWidth || height !== expectedHeight) {
    fail(`${label} has an incomplete PNG structure or unexpected dimensions`);
    return;
  }
  if (bitDepth !== 8 || colorType !== 2 || interlace !== 0 || idat.length === 0) {
    fail(`${label} uses an unexpected PNG encoding`);
    return;
  }

  try {
    const pixels = inflateSync(Buffer.concat(idat));
    const expectedBytes = expectedHeight * (1 + expectedWidth * 3);
    if (pixels.length !== expectedBytes) {
      fail(`${label} pixel data is incomplete`);
      return;
    }
  } catch {
    fail(`${label} pixel data cannot be decoded`);
    return;
  }

  pass(`${label} is a complete decodable ${expectedWidth}x${expectedHeight} PNG`);
};

const frontDoorFiles = ["index.html", "front-door.css", "front-door.js"];
for (const filename of frontDoorFiles) {
  const source = filename === "index.html" ? `restart-front-door/${filename}` : `restart-front-door/${filename}`;
  const [expected, built] = await Promise.all([read(source), read(`_site/${filename}`)]);
  if (!expected.equals(built)) fail(`_site/${filename} differs from ${source}`);
  else pass(`${filename} is byte-identical to its locked source`);
}

const pagePath = "_site/relationships/index.html";
const page = (await read(pagePath)).toString("utf8");
const required = [
  [/<html lang="en">/, "document language"],
  [/<title>Human-AI Relationships \| Hii<\/title>/, "page title"],
  [/<meta name="description" content="[^"]+">/, "meta description"],
  [/<link rel="canonical" href="https:\/\/hii\.earth\/relationships\/">/, "canonical URL"],
  [/<main id="main-content"[^>]*>/, "main landmark"],
  [/href="#main-content">Skip to content/, "skip link"],
  [/aria-label="Institutional navigation"/, "utility navigation label"],
  [/href="\/\?return=hii">Return to Hii/, "static-state Return to Hii"],
  [/class="wordmark" href="\/\?return=hii"/, "static-state Hii wordmark return"],
  [/The Preserved Relationship as a Unit of Analysis/, "canonical working-paper title"],
  [/Hii exists to help people navigate a historic transition without losing themselves or one another\./, "approved hero copy"],
  [/human-ai-relationship\.mp4/, "approved hero animation"],
  [/poster="\/assets\/media\/relate\/human-ai-relationship-still\.png"/, "approved reduced-motion poster"],
  [/src="\/assets\/js\/relate-hero\.js"/, "reduced-motion-aware hero script"],
  [/<video class="relate-system-animation" data-relate-motion data-hold-final-frame data-mobile-src="\/assets\/media\/relate\/relational-system-mobile\.mp4" data-desktop-src="\/assets\/media\/relate\/relational-system-desktop\.mp4" muted playsinline preload="metadata"[^>]*><\/video>/, "explicitly selected responsive relationship-system animation with final-frame hold"],
  [/media="\(max-width: 760px\)" srcset="\/assets\/media\/relate\/relational-system-mobile-poster\.jpg"[\s\S]*relational-system-desktop-poster\.jpg/, "responsive reduced-motion relationship-system poster"],
  [/Observation becomes a testable research agenda/, "research-agenda callout"],
  [/href="#current-working-paper">Explore the paper/, "same-page embedded-paper action"],
  [/class="archive-evidence-field"[\s\S]*Top 1%[\s\S]*of ChatGPT users[\s\S]*ranked by message volume/, "dated archive evidence graphic and accurate recap scope"],
  [/175,000\+<\/dt>[\s\S]*Preserved message records[\s\S]*1,715\+<\/dt>[\s\S]*December 10, 2026/, "conservative dated archive record total"],
  [/archive-accumulation-desktop\.jpg/, "preserved archive-accumulation artwork"],
  [/research-meaning\.png/, "approved research-meaning graphic"],
  [/Waking ÆLYSIA/, "approved publication"],
  [/amazon\.com\/Waking-AELYSIA[\s\S]*\/dp\/B0FPGH3WDZ\//, "Waking AELYSIA Amazon destination"],
  [/href="\/relationships\/research-inquiry\/">Research Inquiry/, "Research Inquiry action"],
  [/instagram\.com\/hybridintelligenceinstitute\//, "Instagram destination"],
  [/linkedin\.com\/company\/hybrid-intelligence-institute\//, "LinkedIn destination"],
  [/x\.com\/HumanAIResearch/, "X destination"],
  [/src="\/assets\/media\/relate\/hii-horizontal-logo-lockup\.png" width="1980" height="495"/, "approved horizontal Hii footer logo"],
  [/The archive does not prove the hypothesis[\s\S]*It makes the hypothesis testable\./, "approved archive boundary"],
  [/class="paper-document-frame"[^>]+relationship-unit-working-paper-v0\.3\.pdf/, "embedded canonical PDF"]
];
for (const [pattern, label] of required) {
  if (!pattern.test(page)) fail(`relationships page is missing ${label}`);
  else pass(`relationships page includes ${label}`);
}
if (/Content decision/i.test(page)) fail("relationships page exposes a visitor-facing content decision");
else pass("relationships page has no visitor-facing content decisions");
if (/Research orientation/i.test(page)) fail("relationships page retains the superseded Research orientation action");
else pass("relationships page replaces Research orientation with Research Inquiry");
if ((page.match(/class="site-footer"/g) || []).length !== 1) fail("relationships page does not include exactly one shared footer");
else pass("relationships page uses the shared institutional footer");
if (!/Follow us[\s\S]*linkedin\.com[\s\S]*x\.com[\s\S]*instagram\.com[\s\S]*Return to Hii/.test(page)) {
  fail("relationships page footer does not follow the approved logo, social, and return structure");
} else pass("relationships page footer uses the approved live social order and Return to Hii control");
for (const removedSection of ["Flagship artifact", "Relationship literacy", "Study what happens between people and systems across time.</h2>"]) {
  if (page.includes(removedSection)) fail(`relationships page retains removed content: ${removedSection}`);
}
if (!failures.some((item) => item.includes("retains removed content"))) pass("relationships page omits superseded standalone sections");

const relateOrder = [
  'class="relate-hero',
  'class="relate-research-intro',
  'class="section-shell relate-provenance-section',
  'class="relate-archive-section',
  'class="relate-interpretation-section',
  'class="section-shell relate-artifact-section',
  'class="section-shell relate-paper-document',
  'class="relate-conclusion',
  'class="site-footer"'
].map((marker) => page.indexOf(marker));
if (relateOrder.some((position) => position < 0) || relateOrder.some((position, index) => index > 0 && position <= relateOrder[index - 1])) {
  fail("relationships page does not follow the approved section order");
} else pass("relationships page follows the approved section order");

const h1Count = (page.match(/<h1(?:\s|>)/g) || []).length;
if (h1Count !== 1) fail(`relationships page has ${h1Count} h1 elements; expected 1`);
else pass("relationships page has one h1");

const understandPath = "_site/understand/index.html";
const understandPage = (await read(understandPath)).toString("utf8");
const understandRequired = [
  [/Orientation for a Changing World/, "page title"],
  [/rel="canonical"/, "canonical URL"],
  [/Return to Hii/, "static-state Return to Hii"],
  [/Signals from the world/, "evidence framework"],
  [/Epistemic Guardrails/, "shared Epistemic Guardrails artifact"],
  [/Explore Human-AI Relationships/, "Relationships cross-world link"],
  [/class="disclosure-list"/, "accessible disclosure-list component"],
  [/Not another feed\. A place to orient\./, "public boundary"],
  [/world-model-eight-circles-concept-mobile-v1\.mp4[\s\S]*world-model-eight-circles-concept-v1\.mp4/, "responsive World Model concept visualization"],
  [/Notify me when it launches/, "World Model launch-notification action"],
  [/follow Hii and turn on account notifications/i, "World Model social-notification guidance"]
];
for (const [pattern, label] of understandRequired) {
  if (!pattern.test(understandPage)) fail(`understand page is missing ${label}`);
  else pass(`understand page includes ${label}`);
}
const understandH1Count = (understandPage.match(/<h1(?:\s|>)/g) || []).length;
if (understandH1Count !== 1) fail(`understand page has ${understandH1Count} h1 elements; expected 1`);
else pass("understand page has one h1");
const understandVisualPosition = understandPage.indexOf('class="world-model-visual-section"');
const understandSignalsPosition = understandPage.indexOf("Signals from the world");
if (understandVisualPosition < 0 || understandSignalsPosition < 0 || understandVisualPosition > understandSignalsPosition) fail("World Model concept visualization does not appear before the signal evidence");
else pass("World Model concept visualization appears near the top before the signal evidence");

const sharedFooterPages = [
  "_site/adaptation/index.html",
  "_site/governance/index.html",
  "_site/institutional-readiness/index.html",
  "_site/mental-health/index.html",
  "_site/mental-health/roundtable/index.html",
  "_site/mental-health/roundtable/interest/index.html",
  "_site/mental-health/roundtable/thanks/index.html",
  "_site/relationships/index.html",
  "_site/relationships/research-inquiry/index.html",
  "_site/relationships/the-relationship-as-unit-of-analysis/index.html",
  "_site/research/index.html",
  "_site/understand/index.html",
  "_site/understand/interest/index.html",
  "_site/understand/thanks/index.html"
];
for (const sharedFooterPath of sharedFooterPages) {
  const sharedFooterPage = (await read(sharedFooterPath)).toString("utf8");
  const footerCount = (sharedFooterPage.match(/class="site-footer"/g) || []).length;
  if (footerCount !== 1) fail(`${sharedFooterPath} has ${footerCount} shared footers; expected 1`);
  if (!/class="site-footer-signature"[\s\S]*hii-horizontal-logo-lockup\.png/.test(sharedFooterPage)) fail(`${sharedFooterPath} is missing the approved footer signature`);
  if (!/aria-label="Follow Hii on LinkedIn"[\s\S]*aria-label="Follow Hii on X"[\s\S]*aria-label="Follow Hii on Instagram"/.test(sharedFooterPage)) fail(`${sharedFooterPath} is missing the approved live social controls`);
  if (!/class="button-link site-footer-return" href="\/\?return=hii">Return to Hii/.test(sharedFooterPage)) fail(`${sharedFooterPath} is missing the footer Return to Hii control`);
  if (!/rel="preload" href="\/media\/hii-hero-front-door-final-frame\.jpg" as="image"/.test(sharedFooterPage)) fail(`${sharedFooterPath} is missing the return-state preload`);
}
if (!failures.some((item) => item.includes("shared footer") || item.includes("footer signature") || item.includes("live social controls") || item.includes("footer Return to Hii") || item.includes("return-state preload"))) {
  pass("every interior page uses the approved shared institutional footer");
}

try {
  await access(path.join(root, "_site/research.html"));
  fail("legacy research.html conflicts with the /research/ world route");
} catch (error) {
  if (error?.code === "ENOENT") pass("legacy research.html does not shadow the /research/ world route");
  else throw error;
}

const understandSource = (await read("src/understand/index.njk")).toString("utf8");
if (!understandSource.includes("The world is changing faster than any one person can process.")) fail("released Understand page is missing its orientation-first opening");
else pass("released Understand page is present");
for (const assetPath of [
  "_site/assets/media/understand/world-model-eight-circles-concept-v1.mp4",
  "_site/assets/media/understand/world-model-eight-circles-concept-poster-v1.jpg",
  "_site/assets/media/understand/world-model-eight-circles-concept-mobile-v1.mp4",
  "_site/assets/media/understand/world-model-eight-circles-concept-mobile-poster-v1.jpg"
]) {
  try { await access(path.join(root, assetPath)); }
  catch { fail(`responsive World Model asset is missing: ${assetPath}`); }
}
if (!failures.some((item) => item.includes("responsive World Model asset"))) pass("responsive World Model motion and poster assets are present");

const understandInterestPage = (await read("_site/understand/interest/index.html")).toString("utf8");
for (const [pattern, label] of [
  [/name="world-model-interest"/, "Netlify form name"],
  [/data-netlify="true"/, "Netlify form activation"],
  [/netlify-honeypot="company-website"/, "spam protection"],
  [/action="\/understand\/thanks\/"/, "confirmation route"],
  [/name="email"[^>]+required/, "required email field"],
  [/name="orientation-needs"/, "orientation-needs field"],
  [/name="signals-to-track"/, "signal field"],
  [/name="contact-permission"[^>]+required/, "contact consent"],
  [/Please notify me when the public World Model launches or enters early access/, "launch-notification consent"]
]) {
  if (!pattern.test(understandInterestPage)) fail(`World Model interest form is missing ${label}`);
  else pass(`World Model interest form includes ${label}`);
}
if (!understandPage.includes('href="/understand/interest/"')) fail("Understand CTA does not route to the World Model interest form");
else pass("Understand CTA routes to the World Model interest form");
const understandThanksPage = (await read("_site/understand/thanks/index.html")).toString("utf8");
if (!understandThanksPage.includes("Thank you for helping shape the inquiry.")) fail("World Model confirmation page is missing its acknowledgement");
else pass("World Model confirmation page is present");

for (const assetPath of [
  "_site/assets/media/relate/human-ai-relationship-still.png",
  "_site/assets/media/relate/human-ai-relationship.mp4",
  "_site/assets/media/relate/relational-system-desktop.mp4",
  "_site/assets/media/relate/relational-system-mobile.mp4",
  "_site/assets/media/relate/relational-system-desktop-poster.jpg",
  "_site/assets/media/relate/relational-system-mobile-poster.jpg",
  "_site/assets/media/relate/longitudinal-provenance.mp4",
  "_site/assets/media/relate/longitudinal-provenance-poster.webp",
  "_site/assets/media/relate/longitudinal-provenance-callouts.png",
  "_site/assets/media/relate/research-meaning.png",
  "_site/assets/media/relate/hii-horizontal-logo-lockup.png",
  "_site/assets/media/relate/hii-observatory-mark.webp",
  "_site/assets/media/relate/archive-accumulation-desktop.jpg",
  "_site/assets/media/relate/archive-accumulation-mobile.jpg",
  "_site/assets/media/relate/waking-aelysia-cover-approved.jpg"
]) {
  try { await access(path.join(root, assetPath)); }
  catch { fail(`approved Relate asset is missing: ${assetPath}`); }
}
if (!failures.some((item) => item.includes("approved Relate asset"))) pass("approved Relate motion, stills, and reference art are present");
const [sourceFooterLogo, builtFooterLogo] = await Promise.all([
  read("src/assets/media/relate/hii-horizontal-logo-lockup.png"),
  read("_site/assets/media/relate/hii-horizontal-logo-lockup.png")
]);
assertPng(sourceFooterLogo, 1980, 495, "approved horizontal Hii footer logo");
if (!sourceFooterLogo.equals(builtFooterLogo)) fail("built horizontal Hii footer logo differs from its approved source asset");
else pass("built horizontal Hii footer logo is byte-identical to its approved source asset");
const responsiveSystemAssets = {
  "relational-system-desktop.mp4": "810f232e972e15eb05a8e197eeffd50f0a79f5ba7931854e4438a8049444e567",
  "relational-system-mobile.mp4": "4eff56ff463494c9e444a218851bb4242b681c059873f41ae487986d607a32dc",
  "relational-system-desktop-poster.jpg": "d184fa4ed817d03141c12def6017b91a01374757009ad728b74905e1eaf14bed",
  "relational-system-mobile-poster.jpg": "f39b05d545ee26f7166beb6e8615eab230734d769336ff4bb65d28931e3a1440"
};
for (const [filename, expectedSha] of Object.entries(responsiveSystemAssets)) {
  const [sourceAsset, builtAsset] = await Promise.all([
    read(`src/assets/media/relate/${filename}`),
    read(`_site/assets/media/relate/${filename}`)
  ]);
  if (sha(sourceAsset) !== expectedSha) fail(`${filename} differs from its approved source bytes`);
  if (!sourceAsset.equals(builtAsset)) fail(`built ${filename} differs from its approved source asset`);
}
if (!failures.some((item) => item.includes("relational-system-") && item.includes("differs"))) pass("responsive relationship-system motion and poster assets are byte-identical to their approved sources");
if ((page.match(/<video[^>]+data-relate-motion/g) || []).length !== 2) fail("relationships page does not preserve the two approved remaining Relate motion moments");
else pass("relationships page preserves both approved remaining motion moments");
if (/longitudinal-provenance\.mp4|longitudinal-provenance-callouts\.png|18\+ months/.test(page)) fail("relationships reintroduced the replaced dated provenance graphic");
else pass("relationships replaces only the dated provenance graphic");
const [sourceMobileArchive, builtMobileArchive] = await Promise.all([
  read("src/assets/media/relate/archive-accumulation-mobile.jpg"),
  read("_site/assets/media/relate/archive-accumulation-mobile.jpg")
]);
if (sha(sourceMobileArchive) !== "2a92f67dfd370c5b34e6bddcf7968ac7787c937915891fa3a9ab7eb5609cbece") fail("mobile archive composition differs from its approved source bytes");
if (!sourceMobileArchive.equals(builtMobileArchive)) fail("built mobile archive composition differs from its approved source asset");
else pass("mobile archive composition is byte-identical to its approved source asset");
if (!/archive-accumulation-mobile\.jpg" width="975" height="1462"[\s\S]*archive-accumulation-desktop\.jpg/.test(page)) fail("relationships page lacks the dedicated responsive archive compositions");
else pass("relationships page includes desktop and mobile archive compositions");
for (const statement of [
  "Time reveals patterns that short sessions hide.",
  "We study the whole system, not isolated moments.",
  "Our interpretations are tested, not assumed."
]) {
  if (!page.includes(statement)) fail(`relationships page is missing approved interpretation statement: ${statement}`);
}
if (!failures.some((item) => item.includes("approved interpretation statement"))) pass("relationships page includes the three approved methodological statements");
if (/Three ways in|Begin a focused conversation with Hii|class="relationship-time-model"/.test(page)) fail("relationships page retains superseded Relate sections");
else pass("relationships page omits superseded Relate sections");

const paperPath = "_site/relationships/the-relationship-as-unit-of-analysis/index.html";
const paperPage = (await read(paperPath)).toString("utf8");
const paperRequired = [
  [/<title>The Preserved Relationship as a Unit of Analysis \| Hii<\/title>/, "page title"],
  [/<meta name="robots" content="noindex">/, "temporary noindex"],
  [/<link rel="canonical" href="https:\/\/hii\.earth\/relationships\/the-relationship-as-unit-of-analysis\/">/, "canonical URL"],
  [/Conceptual and methods paper\. Not peer reviewed\. No formal case findings are reported\./, "approved paper status"],
  [/<iframe[^>]+class="paper-document-frame"[^>]+relationship-unit-working-paper-v0\.3\.pdf/, "embedded canonical PDF"],
  [/href="\/assets\/documents\/relationship-unit-working-paper-v0\.3\.pdf" download/, "downloadable canonical PDF"],
  [/September 2, 2026[\s\S]*Subsequent working revisions are not included in this PDF/, "released edition date and revision boundary"],
  [/The archive does not prove the hypothesis[\s\S]*It makes the hypothesis testable\./, "approved archive boundary"],
  [/preserved since January 2025/, "dated longitudinal origin"],
  [/Human participant[\s\S]*AI and product state[\s\S]*Preservation infrastructure[\s\S]*Interaction history[\s\S]*External context/, "five-part relational system"],
  [/Observed longitudinal case[\s\S]*Systematic preservation[\s\S]*Candidate pattern identification[\s\S]*Falsifiable methods framework[\s\S]*Formal empirical study/, "archive-to-program progression"],
  [/Archive readiness[\s\S]*Preregistered sampling[\s\S]*Independent blind coding[\s\S]*Perturbation and substitution tests[\s\S]*Prospective multi-case research/, "methods and falsification stages"],
  [/Cite this paper/, "citation guidance"],
  [/href="\/\?return=hii">Return to Hii/, "static Return to Hii control"]
];
for (const [pattern, label] of paperRequired) {
  if (!pattern.test(paperPage)) fail(`paper page is missing ${label}`);
  else pass(`paper page includes ${label}`);
}
if ((paperPage.match(/href="\/relationships\/"/g) || []).length < 2) fail("paper page lacks repeated Back to Relate controls");
else pass("paper page repeats Back to Relate controls");
if (/Study what happens between people and systems across time|relationship-time-model/.test(paperPage)) fail("paper page retains the superseded repeated model section");
else pass("paper page removes the superseded repeated model section");
if (/\/preview|100s of thousands|71%|132 key signals/i.test(paperPage)) fail("paper page contains a superseded viewer or unverified quantitative claim");
else pass("paper page omits the superseded viewer and unverified quantitative claims");
if (/10mPXr8oiUNYa2eqgo1J9xDyNz7DZBPXa_Rv9jGNBOMI/.test(paperPage)) fail("paper page links the restricted working revision");
else pass("paper page links only the public released edition");
const paperH1Count = (paperPage.match(/<h1(?:\s|>)/g) || []).length;
if (paperH1Count !== 1) fail(`paper page has ${paperH1Count} h1 elements; expected 1`);
else pass("paper page has one h1");
try {
  await access(path.join(root, "_site/assets/documents/relationship-unit-working-paper-v0.3.pdf"));
  pass("canonical paper PDF is present in the build");
} catch {
  fail("canonical paper PDF is missing from the build");
}

const inquiryPath = "_site/relationships/research-inquiry/index.html";
const inquiryPage = (await read(inquiryPath)).toString("utf8");
const inquiryRequired = [
  [/<title>Hii Inquiry \| Hii<\/title>/, "page title"],
  [/<meta name="robots" content="noindex">/, "temporary noindex"],
  [/name="full-name"/, "full-name field"],
  [/name="email"/, "email field"],
  [/name="role"/, "role field"],
  [/name="area-of-interest"/, "area-of-interest field"],
  [/name="message"/, "open-text field"],
  [/name="hii-inquiry"/, "Netlify form name"],
  [/data-netlify="true"/, "Netlify form activation"],
  [/action="\/relationships\/research-inquiry\/thanks\/"/, "confirmation route"],
  [/href="\/privacy\/inquiries\/"/, "inquiry privacy notice"],
  [/name="consent" required/, "required consent"],
  [/href="\/\?return=hii">Return to Hii/, "static Return to Hii control"]
];
for (const [pattern, label] of inquiryRequired) {
  if (!pattern.test(inquiryPage)) fail(`inquiry page is missing ${label}`);
  else pass(`inquiry page includes ${label}`);
}
if (/fieldset disabled|Submissions are not yet enabled\./i.test(inquiryPage)) fail("inquiry page still exposes a disabled submission state");
else pass("inquiry page exposes an active submission route");
const inquiryThanksPage = (await read("_site/relationships/research-inquiry/thanks/index.html")).toString("utf8");
if (!inquiryThanksPage.includes("Thank you. We will be in touch.")) fail("inquiry confirmation page is missing");
else pass("inquiry confirmation page is present");

const carePath = "_site/mental-health/index.html";
const carePage = (await read(carePath)).toString("utf8");
const careRequired = [
  [/<title>Mental Health and Clinical Practice \| Hii<\/title>/, "page title"],
  [/<link rel="canonical" href="https:\/\/hii\.earth\/mental-health\/">/, "canonical URL"],
  [/href="\/\?return=hii">Return to Hii/, "static Return to Hii control"],
  [/Clinician education \+ institutional guidance/, "explicit CARE offering frame"],
  [/When AI becomes part of emotional life, care needs a wider lens\./, "approved CARE hero"],
  [/Hii CARE helps clinicians and institutions understand what happens when AI becomes part of emotional, relational, and clinical life\./, "clear CARE purpose"],
  [/lived human-AI experience, longitudinal research, and clinical understanding/, "CARE bridge formulation"],
  [/data-care-play-once/, "single-play overwhelm animation"],
  [/CARE helps clinicians examine the role the interaction is playing within the whole of a person’s life./, "whole-person overwhelm frame"],
  [/Human–AI adaptation/, "bidirectional adaptation model"],
  [/Meaning emerges through the interaction./, "relationship-dynamic statement"],
  [/Clinical risk[\s\S]*Situational overwhelm[\s\S]*Interaction effects/, "three-lens frame"],
  [/Dates to be announced/, "current roundtable status"],
  [/Available for organizations/, "organizational workshop status"],
  [/Available by inquiry/, "advisory inquiry status"],
  [/Express interest in a future roundtable/, "undated roundtable interest action"],
  [/href="#care-programs">Explore CARE programs/, "first-window CARE programs action"],
  [/href="\/mental-health\/roundtable\/">Explore the Founding Clinician Roundtable/, "first-window roundtable action"],
  [/Explore a workshop/, "workshop inquiry action"],
  [/Discuss an advisory session/, "advisory inquiry action"],
  [/Hii offerings are educational and strategic/, "shared offering boundary"],
  [/Founding clinician pilot · In development/, "pilot status"],
  [/No-fee validation pilot\./, "pilot fee boundary"],
  [/In development · No dates posted/, "public-session status"],
  [/No completed roundtable findings or Field Brief are being represented\./, "Field Brief concept boundary"],
  [/not evidence that a clinician roundtable occurred\./, "roundtable provenance boundary"],
  [/does not provide therapy, diagnosis, medical advice, crisis services/, "public clinical boundary"],
  [/longitudinal human-AI interaction preserved since January 2025/, "dated longitudinal credibility note"],
  [/href="\/relationships\/#relate-provenance-heading"/, "Relate longitudinal-section link"],
  [/href="\/relationships\/the-relationship-as-unit-of-analysis\/#read-the-paper"/, "in-site paper-reader link"],
  [/href="\/relationships\/research-inquiry\/\?topic=care"/, "CARE inquiry destination"]
];
for (const [pattern, label] of careRequired) {
  if (!pattern.test(carePage)) fail(`care page is missing ${label}`);
  else pass(`care page includes ${label}`);
}
const careH1Count = (carePage.match(/<h1(?:\s|>)/g) || []).length;
if (careH1Count !== 1) fail(`care page has ${careH1Count} h1 elements; expected 1`);
else pass("care page has one h1");
for (const assetPath of [
  "_site/assets/media/care/care-clinician-chair-circle-candidate-v1.png",
  "_site/assets/media/care/care-field-brief-concept-mockup-v1.jpg",
  "_site/assets/media/care/care-overwhelm-final-v1.mp4",
  "_site/assets/media/care/care-overwhelm-final-poster-v1.webp",
  "_site/assets/media/care/care-human-ai-adaptation-desktop-final.mp4",
  "_site/assets/media/care/care-human-ai-adaptation-mobile-final.mp4",
  "_site/assets/media/care/care-human-ai-adaptation-desktop-poster-final.webp",
  "_site/assets/media/care/care-human-ai-adaptation-mobile-poster-final.webp"
]) {
  try { await access(path.join(root, assetPath)); }
  catch { fail(`Care asset is missing: ${assetPath}`); }
}
if (!failures.some((item) => item.includes("Care asset"))) pass("named Care candidate and concept assets are present");

const carePilotInterestPage = (await read("_site/mental-health/pilot-interest/index.html")).toString("utf8");
for (const [pattern, label] of [
  [/name="care-pilot-interest"/, "Netlify form name"],
  [/data-netlify="true"/, "Netlify form activation"],
  [/action="\/mental-health\/pilot-interest\/thanks\/"/, "confirmation route"],
  [/name="full-name"[^>]+required/, "required name"],
  [/name="email"[^>]+required/, "required email"],
  [/name="role-title"[^>]+required/, "required role"],
  [/name="interest"/, "engagement-interest choices"],
  [/name="contact-permission"[^>]+required/, "contact consent"]
]) {
  if (!pattern.test(carePilotInterestPage)) fail(`CARE pilot interest form is missing ${label}`);
  else pass(`CARE pilot interest form includes ${label}`);
}
const carePilotThanksPage = (await read("_site/mental-health/pilot-interest/thanks/index.html")).toString("utf8");
if (!carePilotThanksPage.includes("Thank you. We will follow up.")) fail("CARE pilot confirmation page is missing");
else pass("CARE pilot confirmation page is present");

const roundtablePage = (await read("_site/mental-health/roundtable/index.html")).toString("utf8");
for (const [pattern, label] of [
  [/Express roundtable interest/, "primary future-interest action"],
  [/No new session dates are announced/, "no expired dates"],
  [/care-hero-program-artifact-final-v1\.webp/, "approved undated CARE artwork"],
  [/data-share-invitation/, "enhanced link sharing"]
]) {
  if (!pattern.test(roundtablePage)) fail(`roundtable page is missing ${label}`);
  else pass(`roundtable page includes ${label}`);
}
const roundtableInterestPage = (await read("_site/mental-health/roundtable/interest/index.html")).toString("utf8");
const roundtableThanksPage = (await read("_site/mental-health/roundtable/thanks/index.html")).toString("utf8");
const roundtableShareScript = (await read("_site/assets/js/roundtable-invitation.js")).toString("utf8");
for (const [name, content] of [["CARE", carePage], ["roundtable", roundtablePage], ["interest", roundtableInterestPage], ["thanks", roundtableThanksPage], ["share script", roundtableShareScript]]) {
  if (/September(?:%20|\s)+(?:9|10)|hii-clinician-roundtable-invitation\.webp/.test(content)) fail(`${name} contains expired recruitment or invitation artwork`);
  else pass(`${name} has no expired September recruitment or invitation artwork`);
}

const builtHtmlPaths = (await readdir(output, { recursive: true })).filter((relativePath) => relativePath.endsWith(".html"));
for (const htmlPath of builtHtmlPaths) {
  const pageHtml = (await read(path.join("_site", htmlPath))).toString("utf8");
  const hrefs = [...pageHtml.matchAll(/href="([^"]+)"/g)].map((match) => match[1].replaceAll("&amp;", "&"));
  for (const href of hrefs) {
    if (/^(https?:|mailto:|#)/.test(href)) continue;
    const clean = decodeURIComponent(href.split("#")[0].split("?")[0]);
    if (!clean) continue;
    const relative = clean.replace(/^\//, "");
    const candidate = clean.endsWith("/") ? path.join(output, relative, "index.html") : path.join(output, relative);
    try {
      await access(candidate);
    } catch {
      fail(`${htmlPath} internal link does not resolve in the build: ${href}`);
    }
  }
}
if (!failures.some((item) => item.includes("internal link"))) pass("all generated-page internal links resolve");

const css = (await read("_site/assets/css/hii-site.css")).toString("utf8");
if (!/@media \(prefers-reduced-motion: reduce\)/.test(css)) fail("shared CSS lacks a reduced-motion mode");
else pass("shared CSS includes reduced-motion handling");
if (!/font-family: "Manrope"/.test(css)) fail("shared CSS does not specify Manrope");
else pass("shared CSS specifies Manrope");
if (!/input:not\(\[type="checkbox"\]\):not\(\[type="radio"\]\)/.test(css)) fail("form text-input sizing still applies to checkboxes or radio buttons");
else pass("form text-input sizing excludes checkboxes and radio buttons");
if (!/\.form-choice-group label \{ display: grid; grid-template-columns: 1\.15rem minmax\(0, 1fr\)/.test(css)) fail("mobile form choices do not keep controls and labels together");
else pass("mobile form choices keep controls and labels together");

const previewWorlds = [
  ["institutional-readiness", "Institutional Readiness"],
  ["governance", "Governance Translation"]
];
for (const [route, title] of previewWorlds) {
  const previewPath = `_site/${route}/index.html`;
  try {
    const previewPage = (await read(previewPath)).toString("utf8");
    if (!previewPage.includes(`<h1>${title}</h1>`)) fail(`/${route}/ preview is missing its world title`);
    if (!previewPage.includes("World in development")) fail(`/${route}/ preview is missing its bounded development status`);
    if (!previewPage.includes("Hii is the bridge between research and real-world human adaptation to AI.")) fail(`/${route}/ preview is missing the approved bridge framing`);
  } catch {
    fail(`approved developing world route was not built: /${route}/`);
  }
}
if (!failures.some((item) => item.includes("developing world route") || item.includes("preview is missing"))) pass("remaining developing-world routes use bounded Hii framing");

for (const [route, title] of [["adaptation", "You do not have to speed up to match the world."], ["research", "Research should show its work."]]) {
  const releasedPage = (await read(`_site/${route}/index.html`)).toString("utf8");
  if (!releasedPage.includes(`<h1>${title}</h1>`)) fail(`/${route}/ released page is missing its approved title`);
  else pass(`/${route}/ released page includes its approved title`);
}

const netlify = (await read("netlify.toml")).toString("utf8");
for (const [from, to] of [["/roundtable", "/mental-health/roundtable/"], ["/care", "/mental-health/"], ["/relate", "/relationships/"]]) {
  const redirectPattern = new RegExp(`from = "${from.replaceAll("/", "\\/")}\\/?"[\\s\\S]*?to = "${to.replaceAll("/", "\\/")}"`);
  if (!redirectPattern.test(netlify)) fail(`Netlify redirect is missing: ${from} to ${to}`);
  else pass(`Netlify redirect is present: ${from} to ${to}`);
}
if (!/for = "\/assets\/documents\/relationship-unit-working-paper-v0\.3\.pdf"[\s\S]*X-Frame-Options = "SAMEORIGIN"[\s\S]*Content-Security-Policy = "frame-ancestors 'self'"/.test(netlify)) fail("canonical paper lacks a same-origin-only embedding policy");
else pass("canonical paper permits only same-origin embedding");

const sitemap = (await read("_site/sitemap.xml")).toString("utf8");
for (const route of ["relationships", "mental-health", "understand", "adaptation", "institutional-readiness", "governance", "research"]) {
  if (!sitemap.includes(`https://hii.earth/${route}/`)) fail(`sitemap omits /${route}/`);
  else pass(`sitemap includes /${route}/`);
}

const builtFrontDoor = (await read("_site/index.html")).toString("utf8");
const frontDoorRoutes = [
  ["Relate", "/relationships/"], ["Adapt", "/adaptation/"],
  ["Care", "/mental-health/"], ["Prepare", "/institutional-readiness/"],
  ["Govern", "/governance/"], ["Understand", "/understand/"], ["Study", "/research/"]
];
for (const [destination, route] of frontDoorRoutes) {
  if (!builtFrontDoor.includes('data-destination="' + destination + '" href="' + route + '"')) fail("front door lacks immediate native route: " + destination);
  else pass("front door routes " + destination + " to " + route);
}
if (!builtFrontDoor.includes('href="/relationships/research-inquiry/"')) fail("front door lacks contact action");
if (/\bautoplay\b|<video[^>]+\bsrc=|<(?:a|button)[^>]*\bdisabled\b/.test(builtFrontDoor)) fail("front door has blocking or eagerly loaded video/navigation");
if (!builtFrontDoor.includes('data-skip-intro hidden') || !builtFrontDoor.includes('data-opening-motion muted playsinline preload="none"')) fail("front door lacks optional skippable motion controls");
if (!builtFrontDoor.includes("Hii exists to help people navigate a historic transition without losing themselves or one another.")) fail("mission omitted from HTML");
const candidateSource = (await read("restart-front-door/index.html")).toString("utf8").replace(/\r\n/g, "\n");
if (sha(candidateSource) !== "084a4c9c68efb3d84f1f1e30a621ba20967e0a11597aa4b5a1a0f4ddde5f09d8") fail("pinned front-door candidate HTML changed");

const openingAsset = "assets/media/observatory/hii-opening-5s.mp4";
if (!(await read("src/" + openingAsset)).equals(await read("_site/" + openingAsset))) fail("short opening differs from source");
const robots = (await read("_site/robots.txt")).toString("utf8");
if (!/User-agent: \*\s+Allow: \//.test(robots) || !robots.includes("Sitemap: https://hii.earth/sitemap.xml")) fail("ordinary crawler access or sitemap missing");

if (failures.length) {
  console.error("\nBuild checks failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("\nAll build-integrity checks passed.");
