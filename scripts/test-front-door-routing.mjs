import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const html = await readFile(new URL("../restart-front-door/index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../restart-front-door/front-door.css", import.meta.url), "utf8");
const js = await readFile(new URL("../restart-front-door/front-door.js", import.meta.url), "utf8");
const routes = {
  Relate: "/relationships/", Study: "/research/", Adapt: "/adaptation/",
  Care: "/mental-health/", Prepare: "/institutional-readiness/",
  Govern: "/governance/", Understand: "/understand/"
};
for (const [label, path] of Object.entries(routes)) {
  assert.ok(html.includes('data-destination="' + label + '" href="' + path + '"'), label + " has a native link");
}
assert.ok(html.includes('href="/relationships/research-inquiry/"'));
assert.ok(html.includes('href="/research/"'));
assert.ok(!/<(?:a|button)[^>]*\bdisabled\b/.test(html));
assert.ok(!/data-hero-motion|autoplay|preload="auto"|12\.2/.test(html));
assert.ok(!/loadedmetadata|timeupdate|requestVideoFrameCallback|12\.2/.test(js));
assert.ok(!/<video[^>]+\bsrc=/.test(html));
assert.ok(html.includes('preload="none"'));
assert.ok(css.includes("prefers-reduced-motion: reduce"));
assert.ok(html.includes('href="/media/hii-film-approved-web-1080p.mp4" data-film-open'));

for (const mobile of [false, true]) {
  const listeners = {};
  const trigger = {addEventListener: (name, cb) => listeners[name] = cb, focus() {}};
  const dialog = {showModal() { this.open = true; }, close() { this.open = false; }, addEventListener: (name, cb) => listeners[name] = cb};
  const close = {addEventListener() {}};
  const film = {play: () => Promise.resolve(), pause() {}, removeAttribute() { delete this.src; }, load() {}};
  const map = {"[data-film-open]": trigger, "[data-film-layer]": dialog, "[data-hii-film]": film, "[data-return-hii]": close};
  vm.runInNewContext(js, {document: {querySelector: key => map[key]}, window: {matchMedia: () => ({matches: mobile})}});
  assert.equal(film.src, undefined, "film does not load at entry");
  listeners.click({preventDefault() {}});
  assert.equal(dialog.open, true);
  assert.equal(film.src, mobile ? "/media/hii-film-mobile-vertical.mp4" : "/media/hii-film-approved-web-1080p.mp4");
  listeners.close();
  assert.equal(film.src, undefined, "film releases network source on close");
}
console.log("Immediate native links, research and contact, no autoplay gate, reduced motion, lazy responsive Hii film verified.");
