import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const html = await readFile(new URL("../restart-front-door/index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../restart-front-door/front-door.css", import.meta.url), "utf8");
const js = await readFile(new URL("../restart-front-door/front-door.js", import.meta.url), "utf8");
const routes = {Relate:"/relationships/",Adapt:"/adaptation/",Care:"/mental-health/",Prepare:"/institutional-readiness/",Govern:"/governance/",Understand:"/understand/",Study:"/research/"};
for (const [label,path] of Object.entries(routes)) {
  assert.ok(html.includes('data-destination="'+label+'" href="'+path+'"'),label+" has a native semantic link in initial HTML");
}
assert.ok(html.includes('href="/relationships/research-inquiry/"'));
assert.ok(html.includes('Hii exists to help people navigate a historic transition without losing themselves or one another.'));
assert.ok(html.includes('Hii is the bridge between research and real-world human adaptation to AI.'));
assert.ok(html.includes('src="/media/hii-hero-front-door-final-frame.jpg"'));
assert.ok(!/<(?:a|button)[^>]*\bdisabled\b/.test(html));
assert.ok(!/\bautoplay\b|preload="auto"|12\.2/.test(html));
assert.ok(!/<video[^>]+\bsrc=/.test(html));
assert.ok(html.includes('data-opening-motion muted playsinline preload="none"'));
assert.ok(html.includes('data-skip-intro hidden'));
assert.ok(/\.world\s*\{[^}]*justify-content:\s*flex-start/.test(css),"world headings share a top-aligned baseline even if descriptions wrap");
assert.ok(!/\.world\s*\{[^}]*justify-content:\s*center/.test(css),"no independently vertically centered destination groups");
assert.ok(/\.mission-lead\s*\{[^}]*text-wrap:\s*balance/.test(css),"mission line lengths intentionally balanced");
assert.ok(/\.keep-together\s*\{[^}]*white-space:\s*nowrap/.test(css),"prevent splitting human adaptation");
assert.ok(html.includes('<span class="keep-together">human adaptation</span>'));

assert.ok(!html.includes('data-replay-intro'),"no replay button");
assert.ok(css.includes("prefers-reduced-motion: reduce"));
assert.ok(html.includes('href="/media/hii-film-approved-web-1080p.mp4" data-film-open'));
assert.ok(!/\.destinations\s*\{[^}]*\b(?:visibility\s*:\s*hidden|opacity\s*:\s*0|display\s*:\s*none|pointer-events\s*:\s*none)/s.test(css));

function harness({seen=false, reduced=false, returning=false, mobile=false, reject=false}={}) {
  const node=(extra={})=>({hidden:true, focused:false, events:{}, addEventListener(n,cb){this.events[n]=cb;}, focus(){this.focused=true;}, ...extra});
  const media=()=>node({play(){return reject?Promise.reject(new Error("autoplay blocked")):Promise.resolve();},pause(){},load(){},removeAttribute(key){delete this[key];},classList:{add(){},remove(){}}});
  const opening=media(), skip=node(), firstWorld=node(), film=media(), trigger=node(), close=node();
  const dialog=node({showModal(){this.open=true;},close(){this.open=false;this.events.close?.();}});
  const mapping={"[data-opening-motion]":opening,"[data-skip-intro]":skip,"[data-destination]":firstWorld,"[data-film-layer]":dialog,"[data-hii-film]":film,"[data-return-hii]":close};
  let timeout; let storageSeen=seen; let delay;
  const window={matchMedia:q=>({matches:q.includes('reduced-motion')?reduced:mobile,addEventListener(){}}),location:{search:returning?'?return=hii':''},setTimeout:(cb,ms)=>{timeout=cb;delay=ms;return 1;},clearTimeout:()=>{timeout=null;}};
  const localStorage={getItem:()=>storageSeen?'1':null,setItem:()=>{storageSeen=true;}};
  vm.runInNewContext(js,{window,document:{querySelector:key=>mapping[key],querySelectorAll:()=>[trigger],activeElement:null},URLSearchParams,localStorage});
  return {opening,skip,firstWorld,film,trigger,dialog,close, get timeout(){return timeout;}, get delay(){return delay;}, get storageSeen(){return storageSeen;}};
}
let h=harness();
assert.equal(h.opening.src,"/assets/media/observatory/hii-opening-5s.mp4");
assert.equal(h.skip.hidden,false,"skip immediately available");
assert.equal(h.delay,5500,"wall-clock ceiling");
assert.equal(h.storageSeen,true);
assert.equal(h.film.src,undefined,"long film not fetched during opening");
h.skip.events.click();
assert.equal(h.opening.src,undefined,"skip releases opening source");
assert.equal(h.firstWorld.focused,true);
h=harness();
assert.equal(h.skip.hidden,false);
h.opening.events.ended();
assert.equal(h.opening.src,undefined,"final still visible at end");
for (const params of [{seen:true},{reduced:true},{returning:true}]) {
  h=harness(params);assert.equal(h.opening.src,undefined,"returning/reduced-motion/session return does not fetch opening");}
h=harness();h.timeout();assert.equal(h.opening.src,undefined,"slow video times out");
h=harness({reject:true});await Promise.resolve();await Promise.resolve();assert.equal(h.opening.src,undefined,"blocked autoplay settles");
for(const mobile of [false,true]) {
 h=harness({seen:true,mobile});
 h.trigger.events.click({preventDefault(){}});
 assert.equal(h.dialog.open,true);
 assert.equal(h.film.src,mobile?"/media/hii-film-mobile-vertical.mp4":"/media/hii-film-approved-web-1080p.mp4");
 h.close.events.click();
 assert.equal(h.film.src,undefined,"film network source released on close");
}
console.log("Native seven-world links, canonical mission, static fallback, skip, five-second ceiling, returning/reduced-motion and lazy film verified.");
