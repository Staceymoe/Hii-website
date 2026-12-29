import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

const digest = (content) => createHash("sha256").update(content).digest("hex");
const sourceOnly = process.argv.includes("--source-only");
// Candidate interface is pinned separately from the previously approved media.
const candidate = {
  "index.html": "ca1ea3fe865a6252c1050467a1d13ad7f29d2e68f7db5e36d5255bf89ab35729",
  "front-door.css": "60d2b75d8a642d5bb989d503dda45c4bf863b59a87762cb0360d2eb6c49ec4a1",
  "front-door.js": "6ac9cb52748840e39c628ff08884f942552684ed5feb0e1666ba295549f7a895"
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
if (!sourceOnly) {
  for (const [file, sha] of Object.entries(media)) await check("_restart/media/" + file, sha);
}
console.log("Front-door candidate integrity verified; approved media checks remain intact.");
