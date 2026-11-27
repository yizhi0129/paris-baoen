// V2 presentation only. Existing event data, registration links and language logic live in app.js.
(() => {
  const root = document.documentElement;
  const video = document.getElementById('home-film');
  const hero = document.querySelector('.film-hero');
  const toggle = document.getElementById('film-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 700px)');
  const connection = navigator.connection;
  if (video) { video.controls = false; video.muted = true; }
  let userPaused = false;
  const fr = () => root.lang === 'fr';
  function translateMedia() {
    document.querySelectorAll('[data-alt]').forEach(image => {
      image.alt = image.dataset.alt.split('|')[fr() ? 1 : 0];
    });
    document.querySelector('.section-jumps')?.setAttribute('aria-label', fr() ? 'Rubriques de cette page' : '本页栏目');
    document.querySelector('.footer-navigation')?.setAttribute('aria-label', fr() ? 'Navigation de pied de page' : '页脚导航');
    hero?.setAttribute('aria-label', fr() ? 'Images de la vie au lieu de pratique' : '道场生活影像');
    if (!video || !toggle) return;
    const paused = video.paused;
    toggle.dataset.paused = String(paused);
    toggle.setAttribute('aria-pressed', String(!paused));
    toggle.querySelector('.film-label').textContent = fr()
      ? (paused ? 'Lire les images' : 'Mettre en pause')
      : (paused ? '播放影像' : '暂停影像');
  }
  new MutationObserver(translateMedia).observe(root, {attributes:true,attributeFilter:['lang']});
  translateMedia();
  if (!video || !toggle || !hero) return;
  function source() {
    const next = mobile.matches ? video.dataset.mobile : video.dataset.desktop;
    if (video.getAttribute('src') !== next) {
      hero.classList.remove('is-playing');
      video.src = next;
      video.load();
    }
  }
  async function play(manual = false) {
    if (!manual && (reduced.matches || connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '') || userPaused || document.hidden)) return;
    source();
    try { await video.play(); }
    catch { hero.classList.remove('is-playing'); translateMedia(); }
  }
  video.addEventListener('playing', () => { hero.classList.add('is-playing'); translateMedia(); });
  video.addEventListener('pause', translateMedia);
  video.addEventListener('error', () => { hero.classList.remove('is-playing'); toggle.hidden = true; });
  toggle.addEventListener('click', () => {
    if (video.paused) { userPaused = false; play(true); }
    else { userPaused = true; video.pause(); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
    else play();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) { video.pause(); hero.classList.remove('is-playing'); }
    else play();
  });
  mobile.addEventListener('change', () => { if (!video.paused && !userPaused) play(); });
  play();
})();
