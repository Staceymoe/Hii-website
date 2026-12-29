(() => {
  // The home page is fully navigable without JavaScript or video metadata.
  const trigger = document.querySelector('[data-film-open]');
  const dialog = document.querySelector('[data-film-layer]');
  const film = document.querySelector('[data-hii-film]');
  const close = document.querySelector('[data-return-hii]');
  if (!trigger || !dialog || !film || !close || typeof dialog.showModal !== 'function') return;

  trigger.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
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
    trigger.focus();
  });
})();
