(() => {
  // The original still and actual links are rendered before any JavaScript,
  // and never hidden, disabled, or dependent on the opening video.
  const opening = document.querySelector('[data-opening-motion]');
  const skip = document.querySelector('[data-skip-intro]');
  const replay = document.querySelector('[data-replay-intro]');
  const firstWorld = document.querySelector('[data-destination]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const seenKey = 'hii-opening-seen-v2';
  const openingSrc = '/assets/media/observatory/hii-opening-3s.mp4';
  let playing = false;
  let timer = null;

  const settle = (focusWorld = false) => {
    if (!opening || !skip || !replay) return;
    const moveFocus = focusWorld || document.activeElement === skip;
    playing = false;
    if (timer !== null) { window.clearTimeout(timer); timer = null; }
    opening.classList.remove('is-playing');
    opening.pause();
    opening.hidden = true;
    opening.removeAttribute('src');
    opening.load();
    skip.hidden = true;
    replay.hidden = false;
    if (moveFocus && firstWorld) firstWorld.focus();
  };
  const start = () => {
    if (!opening || !skip || !replay || playing) return;
    playing = true;
    skip.hidden = false;
    replay.hidden = true;
    opening.hidden = false;
    // Wall-clock ceiling: a slow connection, failed autoplay, or interrupted
    // media response can never make the visitor wait for navigation.
    timer = window.setTimeout(() => settle(), 3200);
    opening.src = openingSrc;
    opening.play().catch(() => { if (playing) settle(); });
  };
  if (opening && skip && replay) {
    opening.addEventListener('playing', () => { if (playing) opening.classList.add('is-playing'); });
    opening.addEventListener('ended', () => { if (playing) settle(); });
    opening.addEventListener('error', () => { if (playing) settle(); });
    skip.addEventListener('click', () => settle(true));
    replay.addEventListener('click', start);
    if (typeof reduce.addEventListener === 'function') reduce.addEventListener('change', e => { if (e.matches && playing) settle(); });
    let seen = false;
    try { seen = localStorage.getItem(seenKey) === '1'; localStorage.setItem(seenKey, '1'); } catch (_) {}
    const isReturn = new URLSearchParams(window.location.search).get('return') === 'hii';
    if (isReturn || reduce.matches || seen) replay.hidden = false;
    else start();
  }

  const triggers = Array.from(document.querySelectorAll('[data-film-open]'));
  const dialog = document.querySelector('[data-film-layer]');
  const film = document.querySelector('[data-hii-film]');
  const close = document.querySelector('[data-return-hii]');
  if (!triggers.length || !dialog || !film || !close || typeof dialog.showModal !== 'function') return;
  let activeTrigger;
  for (const trigger of triggers) trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (playing) settle();
    activeTrigger = trigger;
    const mobile = window.matchMedia('(max-width: 760px) and (orientation: portrait)').matches;
    film.src = mobile ? '/media/hii-film-mobile-vertical.mp4' : '/media/hii-film-approved-web-1080p.mp4';
    dialog.showModal();
    film.play().catch(() => {});
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    film.pause();
    film.removeAttribute('src');
    film.load();
    if (activeTrigger) activeTrigger.focus();
  });
})();
