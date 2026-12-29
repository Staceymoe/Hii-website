import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

const digest = (content) => createHash("sha256").update(content).digest("hex");
const sourceOnly = process.argv.includes("--source-only");
// Candidate interface is pinned separately from the previously approved media.
const candidate = {
  "index.html": "084a4c9c68efb3d84f1f1e30a621ba20967e0a11597aa4b5a1a0f4ddde5f09d8",
  "front-door.css": "dad380104c82361befbac5cb172b6e5c551cad10de46626d2ace73db8223b52a",
  "front-door.js": "d1ef2e1af8a60649d42d20213127d3ee7ff16c61cbc4ef1bc4eb9d6561e0a09d"
};
const media = {
  "hii-hero-front-door-approved.mp4": "e9054efa1eea286e74e50d76ddcb7e436cb2fe733b3a968553da5451de9f904e",
  "hii-film-approved-web-1080p.mp4": "76e000d4d1e8e4e31a45d4f0bcbc412b286c4ac9524ed8fa8e84e145f3475abc",
  "hii-film-mobile-vertical.mp4": "f5b1f899f442fd76283ae47f1332a975b3ce2d625da4f453ed990b1289393b6d",
  "hii-hero-front-door-final-frame.jpg": "181e19e612cc99e16aec938414606da00ad7628e2f672342ce4ce92eed66b8a4"
};
async function check(path, hash, normalize = false) {
  const bytes = await readFile(path);
  const actual = digest(normalize ? bytes.toString("utf8").replace(/\r\n/g, "\n") : bytes);
  if (actual !== hash) throw new Error(path + " checksum changed: " + actual);
}
for (const [file, sha] of Object.entries(candidate)) {
  await check("restart-front-door/" + file, sha, true);
  if (!sourceOnly) await check("_restart/" + file, sha, true);
}
await check("restart-front-door/hii-hero-front-door-final-frame.jpg", media["hii-hero-front-door-final-frame.jpg"]);
await check("src/assets/media/relate/hii-observatory-mark.webp", "328eed87dde71436f1eac314950e2ea2263781e6fdd76845bbe8995a51cdd59f");
await check("src/assets/media/observatory/hii-opening-5s.mp4", "5918d2ea0e83ce3c4b921ce71b576d6bb0565f9d83344120d50940899b656e76");
if (!sourceOnly) {
  for (const [file, sha] of Object.entries(media)) await check("_restart/media/" + file, sha);
}
console.log("Front-door candidate integrity verified; approved media checks remain intact.");
