// The home page: the film behind the words, the egg growing up as you reach it, and the last question typing itself out. The page says everything without any of this.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)'), tall = matchMedia('(max-width: 820px), (max-aspect-ratio: 1/1)');
  document.documentElement.classList.add('js');

  // The film. The still stays up until the first picture of it is ready, so nothing jumps.
  const film = document.querySelector('video.film'), hold = document.querySelector('.hold');
  let held = false;
  // a browser that won't play it (Low Power Mode) leaves the still up, and there's nothing to pause
  const play = () => { if (!held && !document.hidden) film.play().catch(() => {}); };
  function load() {
    if (still.matches || navigator.connection?.saveData) { film.pause(); film.hidden = hold.hidden = true; return; }
    const src = `/assets/raise/hero-${tall.matches ? 'port' : 'land'}.mp4`;
    if (film.getAttribute('src') !== src) { film.hidden = true; film.muted = true; film.src = src; }
    play();
  }
  film.addEventListener('playing', () => { film.hidden = hold.hidden = false; });
  hold.addEventListener('click', () => { held = !held; hold.textContent = held ? 'Play' : 'Pause'; held ? film.pause() : play(); });
  tall.addEventListener('change', load); still.addEventListener('change', load);
  document.addEventListener('visibilitychange', () => document.hidden ? film.pause() : film.src && !film.hidden && play());
  // no need to draw it when it's off the page
  new IntersectionObserver(([e]) => { if (film.src && !film.hidden) e.isIntersecting ? play() : film.pause(); }).observe(document.querySelector('.hero'));
  load();

  const seen = (el, now, part) => new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); now(); } }), { threshold: part }).observe(el);
  const grow = document.querySelector('.grow'); seen(grow, () => grow.classList.add('in'), tall.matches ? .1 : .35);

  // group chat? friendship? relationship? A letter at a time, as in the trailer.
  const typed = document.getElementById('typed'), WORDS = ['group chat?', 'friendship?', 'relationship?'], wait = ms => new Promise(r => setTimeout(r, ms));
  seen(typed, async () => {
    if (still.matches) return;
    typed.classList.add('caret');
    for (let i = 0; ; i = (i + 1) % WORDS.length) {
      const next = WORDS[(i + 1) % WORDS.length]; await wait(2600); if (still.matches) break;
      for (let n = WORDS[i].length - 1; n >= 1; n--) { typed.textContent = WORDS[i].slice(0, n); await wait(28); }
      for (let n = 1; n <= next.length; n++) { typed.textContent = next.slice(0, n); await wait(62); }
    }
    typed.textContent = WORDS[0]; typed.classList.remove('caret');
  }, .6);
})();
