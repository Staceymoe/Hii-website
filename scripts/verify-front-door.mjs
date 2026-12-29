import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

const digest = (content) => createHash("sha256").update(content).digest("hex");
const sourceOnly = process.argv.includes("--source-only");
// Candidate interface is pinned separately from the previously approved media.
const candidate = {
  "index.html": "8dc42d53ed6edfed034940991673112aab12dc32d0d05af297e822b723fbebd9",
  "front-door.css": "6cbbe1e98562274001a7d07e93139627084023f42c32e98ed39448653c4bfb13",
  "front-door.js": "d553804cf702af480a4287542eb631c08dfaf9cf6f2aa60ea8b10b23e07541ce"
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
await check("src/assets/media/observatory/hii-opening-3s.mp4", "ee813c90bbfd9246f9d72d4fba789677fca22a3e81c5157043f667b2c33c0c9d");
if (!sourceOnly) {
  for (const [file, sha] of Object.entries(media)) await check("_restart/media/" + file, sha);
}
console.log("Front-door candidate integrity verified; approved media checks remain intact.");
