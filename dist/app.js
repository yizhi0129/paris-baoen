// Add confirmed events as { date: 'YYYY-MM-DD', time: 'HH:mm', zh: '…', fr: '…' }.
const events = [
  {
    date: '2026-11-28', time: '',
    zh: '禅茶、沙龙 · 第54期',
    fr: 'Thé et méditation, salon · 54e rencontre',
  },
  {
    date: '2026-12-05', time: '',
    zh: '“对法与人生”沙龙 · 第55期 · 地点：Paul家',
    fr: 'Salon « L’Abhidharma et la vie » · 55e rencontre · Chez Paul',
  },
  {
    date: '2026-12-12', time: '',
    zh: '“对法与人生”沙龙 · 第56期',
    fr: 'Salon « L’Abhidharma et la vie » · 56e rencontre',
  },
  {
    date: '2026-12-19', time: '',
    zh: '手工活动 · DIY绘画环保购物袋',
    fr: 'Atelier créatif · Peinture sur sacs de courses réutilisables',
  },
  {
    date: '2026-12-25', time: '',
    zh: '文艺义演 · 老人院',
    fr: 'Spectacle solidaire en maison de retraite',
  },
];

const byId = (id) => document.getElementById(id);
const languageButtons = document.querySelectorAll('[data-lang]');
const navigation = byId('navigation');
const menuToggle = document.querySelector('.menu-toggle');
const dropdowns = [...navigation.querySelectorAll('details')];
const localizedLabels = [
  ['.hero-controls', '首图轮播', 'Diaporama d’accueil'],
  ['#navigation', '主导航', 'Navigation principale'],
  ['#days', '选择日期', 'Choisir une date'],
  ['[data-month="-1"]', '上个月', 'Mois précédent'],
  ['[data-month="1"]', '下个月', 'Mois suivant'],
];
const timeZone = 'Europe/Paris';
const todayParts = new Intl.DateTimeFormat('en-CA', {
  timeZone, year: 'numeric', month: 'numeric', day: 'numeric',
}).formatToParts(new Date());
const parisPart = (type) => Number(todayParts.find((part) => part.type === type).value);
const today = new Date(Date.UTC(parisPart('year'), parisPart('month') - 1, parisPart('day')));
const dateKey = (date) => date.toISOString().slice(0, 10);
function nextPublishedEvent() {
  return events.filter((event) => event.date >= dateKey(today))
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))[0];
}
const initialEvent = nextPublishedEvent();
let selected = initialEvent ? new Date(`${initialEvent.date}T00:00:00Z`) : today;
let month = monthStart(selected);
let language = 'zh';

try {
  if (localStorage.getItem('baoen-v2-language') === 'fr') language = 'fr';
} catch {
  // Language switching also works when browser storage is unavailable.
}

function monthStart(date, offset = 0) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1));
}

function formatDate(date, options) {
  return new Intl.DateTimeFormat(language === 'zh' ? 'zh-CN' : 'fr-FR', {
    ...options, timeZone: 'UTC',
  }).format(date);
}

function showAgendaContent(container, content) {
  container.replaceChildren(content);
  container.classList.remove('is-switching');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  void container.offsetWidth;
  container.classList.add('is-switching');
}

// Presentation details extracted only from the existing published schedule.
// Optional event.description/image/imageType/imageAlt/location/mode/registrationUrl
// fields are supported without requiring any change to the event data format.
const calendarPublishedDetails = {
  '2026-11-28': { title: ['禅茶、沙龙', 'Thé et méditation, salon'], description: ['第54期', '54e rencontre'] },
  '2026-12-05': { title: ['“对法与人生”沙龙', 'Salon « L’Abhidharma et la vie »'], description: ['第55期', '55e rencontre'], location: ['Paul家', 'Chez Paul'] },
  '2026-12-12': { title: ['“对法与人生”沙龙', 'Salon « L’Abhidharma et la vie »'], description: ['第56期', '56e rencontre'] },
  '2026-12-19': { title: ['手工活动', 'Atelier créatif'], description: ['DIY绘画环保购物袋', 'Peinture sur sacs de courses réutilisables'] },
  '2026-12-25': { title: ['文艺义演', 'Spectacle solidaire'], location: ['老人院', 'Maison de retraite'] },
};
const calendarIcons = {
  time: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  location: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',
  mode: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
};
function calendarText(zh, fr) { return language === 'zh' ? zh : fr; }
function localizedEventValue(value) {
  if (Array.isArray(value)) return value[language === 'zh' ? 0 : 1];
  if (value && typeof value === 'object') return value[language] || '';
  return value || '';
}
function appendCalendarFact(list, icon, text) {
  const li = document.createElement('li');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = calendarIcons[icon];
  const label = document.createElement('span');
  label.textContent = text;
  li.append(svg, label);
  list.append(li);
}
function renderAgenda() {
  const container = byId('agenda-events');
  const content = document.createElement('div');
  const date = document.createElement('div');
  date.className = 'agenda-date';
  const number = document.createElement('span');
  number.className = 'agenda-date-number';
  number.textContent = String(selected.getUTCDate()).padStart(2, '0');
  const context = document.createElement('div');
  context.className = 'agenda-date-context';
  for (const options of [{ month: 'long', year: 'numeric' }, { weekday: 'long' }]) {
    const line = document.createElement('span');
    line.textContent = formatDate(selected, options);
    context.append(line);
  }
  date.append(number, context);
  content.append(date);
  const scheduled = events.filter((event) => event.date === dateKey(selected))
    .sort((a, b) => a.time.localeCompare(b.time));
  if (!scheduled.length) {
    const message = document.createElement('p');
    message.className = 'agenda-empty';
    message.textContent = calendarText('这一天暂无活动安排', 'Aucun événement prévu ce jour.');
    content.append(message);
    const upcoming = nextPublishedEvent();
    if (upcoming) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'agenda-upcoming';
      button.textContent = calendarText('查看近期活动 →', 'Voir le prochain événement →');
      button.addEventListener('click', () => {
        selected = new Date(`${upcoming.date}T00:00:00Z`);
        month = monthStart(selected);
        renderCalendar();
        byId('days').querySelector('[aria-pressed="true"]')?.focus();
      });
      content.append(button);
    } else {
      const empty = document.createElement('p');
      empty.className = 'agenda-empty';
      empty.textContent = calendarText('暂无已公布的近期活动。', 'Aucun événement à venir annoncé pour le moment.');
      content.append(empty);
    }
  }
  for (const event of scheduled) {
    const details = calendarPublishedDetails[event.date] || {};
    // Apply poster-specific copy only to its original event, allowing multiple events per day.
    const published = events.find((entry) => entry.date === event.date) === event ? details : {};
    const article = document.createElement('article');
    article.className = 'agenda-event';
    const layout = document.createElement('div');
    layout.className = 'agenda-event-layout';
    const text = document.createElement('div');
    const heading = document.createElement('h3');
    heading.className = 'agenda-event-title';
    heading.textContent = localizedEventValue(event.title || published.title) || event[language];
    text.append(heading);
    const description = localizedEventValue(event.description || published.description);
    if (description) {
      const paragraph = document.createElement('p');
      paragraph.className = 'agenda-description';
      paragraph.textContent = description;
      text.append(paragraph);
    }
    const facts = document.createElement('ul');
    facts.className = 'agenda-facts';
    appendCalendarFact(facts, 'time', event.time || calendarText('时间尚未公布', 'Horaire à venir'));
    appendCalendarFact(facts, 'location', localizedEventValue(event.location || published.location)
      || calendarText('地点尚未公布', 'Lieu à venir'));
    appendCalendarFact(facts, 'mode', localizedEventValue(event.mode)
      || calendarText('参加方式尚未公布', 'Modalités de participation à venir'));
    text.append(facts);
    if (event.registrationUrl && /^(https?:\/\/|\.?\.?\/|#)/.test(event.registrationUrl)) {
      const link = document.createElement('a');
      link.className = 'agenda-registration';
      link.href = event.registrationUrl;
      link.textContent = calendarText('了解活动与报名 →', 'Informations et inscription →');
      text.append(link);
    }
    layout.append(text);
    if (event.image) {
      const image = document.createElement('img');
      image.className = 'agenda-event-photo' + (event.imageType === 'poster' ? ' is-poster' : '');
      image.src = event.image;
      image.alt = localizedEventValue(event.imageAlt) || heading.textContent;
      image.loading = 'lazy';
      image.addEventListener('error', () => { image.remove(); layout.classList.remove('has-image'); }, { once: true });
      layout.classList.add('has-image');
      layout.append(image);
    }
    article.append(layout);
    content.append(article);
  }
  showAgendaContent(container, content);
}

function renderCalendar() {
  byId('month').textContent = formatDate(month, { year: 'numeric', month: 'long' });
  const weekdays = (language === 'zh' ? '一 二 三 四 五 六 日' : 'Lun Mar Mer Jeu Ven Sam Dim').split(' ');
  byId('week').replaceChildren(...weekdays.map((weekday) => {
    const cell = document.createElement('span');
    cell.textContent = weekday;
    return cell;
  }));

  const cells = document.createDocumentFragment();
  const firstWeekday = (month.getUTCDay() + 6) % 7;
  for (let index = 0; index < firstWeekday; index++) {
    const blank = document.createElement('span');
    blank.setAttribute('aria-hidden', 'true');
    cells.append(blank);
  }
  const monthLength = new Date(monthStart(month, 1).getTime() - 86400000).getUTCDate();
  for (let day = 1; day <= monthLength; day++) {
    const date = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), day));
    const value = dateKey(date);
    const button = document.createElement('button');
    button.className = 'day';
    button.type = 'button';
    button.textContent = day;
    button.dataset.date = value;
    const dayEvents = events.filter((event) => event.date === value);
    const dateLabel = formatDate(date, { dateStyle: 'full' });
    button.setAttribute('aria-label', [dateLabel, ...dayEvents.map((event) => event[language])].join(' · '));
    if (dayEvents.length) button.classList.add('has-events');
    button.setAttribute('aria-pressed', String(value === dateKey(selected)));
    if (value === dateKey(today)) button.setAttribute('aria-current', 'date');
    cells.append(button);
  }
  byId('days').replaceChildren(cells);
  renderAgenda();
}

function renderLanguage() {
  document.documentElement.lang = language === 'zh' ? 'zh-Hans' : 'fr';
  const pageTitles = byId('main').dataset.title?.split('|');
  document.title = pageTitles?.[language === 'zh' ? 0 : 1]
    ?? (language === 'zh' ? '巴黎报恩寺 · Temple Bao’en Paris' : 'Temple Bao’en Paris · 巴黎报恩寺');
  document.querySelectorAll('[data-copy]').forEach((element) => {
    element.textContent = element.dataset.copy.split('|')[language === 'zh' ? 0 : 1];
  });
  localizedLabels.forEach(([selector, zh, fr]) => {
    document.querySelector(selector)?.setAttribute('aria-label', language === 'zh' ? zh : fr);
  });
  languageButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.lang === language)));
  updateCarouselLanguage?.();
  if (byId('calendar')) renderCalendar();
}

function closeNavigation() {
  menuToggle.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('is-open');
  dropdowns.forEach((dropdown) => { dropdown.open = false; });
}

for (const button of languageButtons) {
  button.addEventListener('click', () => {
    language = button.dataset.lang;
    try {
      localStorage.setItem('baoen-v2-language', language);
    } catch {
      // The current selection is still available for this page.
    }
    renderLanguage();
  });
}

document.querySelectorAll('[data-month]').forEach((button) => {
  button.addEventListener('click', () => {
    month = monthStart(month, Number(button.dataset.month));
    const firstEvent = events.filter((event) => event.date.startsWith(dateKey(month).slice(0, 7)))
      .sort((a, b) => a.date.localeCompare(b.date))[0];
    selected = month.getTime() === monthStart(today).getTime() ? today
      : firstEvent ? new Date(`${firstEvent.date}T00:00:00Z`) : month;
    renderCalendar();
  });
});

byId('days')?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-date]');
  if (!button) return;
  const previous = byId('days').querySelector('[aria-pressed="true"]');
  if (previous) previous.setAttribute('aria-pressed', 'false');
  selected = new Date(button.dataset.date);
  button.setAttribute('aria-pressed', 'true');
  renderAgenda();
});

byId('days')?.addEventListener('keydown', (event) => {
  const button = event.target.closest('[data-date]');
  const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
  if (!button || !(event.key in offsets)) return;
  event.preventDefault();
  const date = new Date(`${button.dataset.date}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offsets[event.key]);
  selected = date;
  month = monthStart(date);
  renderCalendar();
  byId('days').querySelector(`[data-date="${dateKey(date)}"]`)?.focus();
});

menuToggle.addEventListener('click', () => {
  if (navigation.classList.contains('is-open')) {
    closeNavigation();
  } else {
    menuToggle.setAttribute('aria-expanded', 'true');
    navigation.classList.add('is-open');
  }
});

for (const dropdown of dropdowns) {
  dropdown.addEventListener('toggle', () => {
    if (!dropdown.open) return;
    dropdowns.filter((other) => other !== dropdown).forEach((other) => { other.open = false; });
  });
}

document.addEventListener('click', (event) => {
  if (event.target.closest('nav a') || !event.target.closest('.header-inner')) closeNavigation();
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const openDropdown = dropdowns.find((dropdown) => dropdown.open);
  if (openDropdown) {
    openDropdown.open = false;
    openDropdown.querySelector('summary').focus();
  } else if (navigation.classList.contains('is-open')) {
    closeNavigation();
    menuToggle.focus();
  }
});

function initializeCarousel(track) {
  const carousel = track.closest('.hero');
  const play = byId('hero-play');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const sequence = track.querySelector('.collage-sequence');
  let cycleWidth = 0;
  let offset = 0;
  let frame;
  let lastTime;
  let speed = 0;
  let paused = false;
  let drag;
  let resumeTimer;
  let resumeAt = 0;

  function draw() {
    offset = ((offset % cycleWidth) + cycleWidth) % cycleWidth;
    track.style.transform = `translate3d(-${cycleWidth + offset}px, 0, 0)`;
  }

  function measure() {
    const progress = cycleWidth ? offset / cycleWidth : 0;
    for (const clone of track.querySelectorAll('[data-clone]')) clone.remove();
    const width = sequence.getBoundingClientRect().width;
    cycleWidth = width;
    if (!cycleWidth) return;
    const copies = Math.max(2, Math.ceil(carousel.clientWidth / width) + 1);
    for (let i = 0; i < copies; i++) {
      const clone = sequence.cloneNode(true);
      clone.dataset.clone = '';
      for (const image of clone.querySelectorAll('img')) {
        image.removeAttribute('fetchpriority');
      }
      track.append(clone);
    }
    const previous = sequence.cloneNode(true);
    previous.dataset.clone = '';
    previous.querySelectorAll('img').forEach((image) => image.removeAttribute('fetchpriority'));
    track.prepend(previous);
    offset = progress * cycleWidth;
    draw();
  }

  function canPlay() {
    return !paused && !preference.matches && !document.hidden && !drag
      && !carousel.matches(':focus-visible') && !carousel.querySelector('button:focus-visible');
  }

  function tick(time) {
    const elapsed = lastTime === undefined ? 0 : Math.min(time - lastTime, 64);
    lastTime = time;
    const target = Number.parseFloat(getComputedStyle(carousel).getPropertyValue('--collage-speed')) || 26;
    speed += (target - speed) * (1 - Math.exp(-elapsed / 650));
    offset += speed * elapsed / 1000;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function schedule() {
    cancelAnimationFrame(frame);
    clearTimeout(resumeTimer);
    lastTime = undefined;
    speed = 0;
    if (!canPlay()) return;
    const wait = resumeAt - performance.now();
    if (wait > 0) {
      resumeTimer = setTimeout(schedule, wait);
    } else {
      frame = requestAnimationFrame(tick);
    }
  }

  function updatePlaybackLabel() {
    play.setAttribute('aria-label', language === 'zh'
      ? (paused ? '播放拼贴' : '暂停拼贴')
      : (paused ? 'Lire le défilement' : 'Mettre le défilement en pause'));
    play.dataset.paused = String(paused);
    play.hidden = preference.matches;
    carousel.setAttribute('aria-label', language === 'zh'
      ? '活动人物拼贴，可左右拖动或使用方向键浏览'
      : 'Collage des rencontres, à parcourir par glissement ou avec les touches fléchées');
  }

  play.addEventListener('click', () => {
    paused = !paused;
    updatePlaybackLabel();
    schedule();
  });

  carousel.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('a, button')) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, offset, horizontal: false };
    carousel.setPointerCapture(event.pointerId);
    schedule();
  });

  carousel.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.horizontal && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
      drag.horizontal = true;
      carousel.classList.add('is-dragging');
    }
    if (drag.horizontal) {
      offset = drag.offset - dx;
      draw();
    }
  });

  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    carousel.classList.remove('is-dragging');
    resumeAt = performance.now() + 650;
    schedule();
  }
  carousel.addEventListener('pointerup', endDrag);
  carousel.addEventListener('pointercancel', endDrag);
  carousel.addEventListener('lostpointercapture', endDrag);
  carousel.addEventListener('dragstart', (event) => event.preventDefault());
  carousel.addEventListener('keydown', (event) => {
    if (event.target !== carousel || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    offset += (event.key === 'ArrowRight' ? 1 : -1) * carousel.clientWidth * 0.4;
    draw();
  });
  carousel.addEventListener('focusin', schedule);
  carousel.addEventListener('focusout', () => setTimeout(schedule, 0));
  document.addEventListener('visibilitychange', schedule);
  preference.addEventListener('change', () => {
    updatePlaybackLabel();
    schedule();
  });

  const resizeObserver = new ResizeObserver(measure);
  resizeObserver.observe(carousel);
  resizeObserver.observe(sequence);
  measure();
  schedule();
  return updatePlaybackLabel;
}

const heroTrack = document.querySelector('.hero-track');
const updateCarouselLanguage = heroTrack ? initializeCarousel(heroTrack) : null;
renderLanguage();


// All content pages share the same text entrance.
const pageContent = document.querySelector('main');
if (pageContent && !pageContent.querySelector('.hero')) {
  const textReveal = pageContent.querySelector('.t-stagger') || pageContent;
  textReveal.classList.add('t-stagger');
  textReveal.querySelectorAll('h1, h2, h3, p, li').forEach((line, index) => {
    line.classList.add('t-stagger-line');
    line.style.transitionDelay = `calc(var(--stagger-stagger) * ${Math.min(index, 8)})`;
  });
  textReveal.classList.remove('is-shown');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    void textReveal.offsetHeight;
  }
  textReveal.classList.add('is-shown');
}

const scrollSections = document.querySelectorAll('.calendar-section');
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    }
  }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
  scrollSections.forEach((section) => {
    section.classList.add('scroll-reveal');
    revealObserver.observe(section);
  });
}

async function initializeSloganEntrance() {
  const slogan = document.querySelector('.calendar-intro');
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  if (!slogan) return;

  const underline = slogan.querySelector('.slogan-underline');
  if (underline) {
    const svgNamespace = 'http://www.w3.org/2000/svg';
    const pen = underline.querySelector('.slogan-pen-path');
    const mask = document.createElementNS(svgNamespace, 'mask');
    mask.id = 'slogan-ink-mask';
    mask.setAttribute('maskUnits', 'userSpaceOnUse');
    mask.setAttribute('x', '0');
    mask.setAttribute('y', '0');
    mask.setAttribute('height', '34');
    mask.append(pen);
    const defs = document.createElementNS(svgNamespace, 'defs');
    defs.append(mask);
    underline.append(defs);
    const ink = document.createElementNS(svgNamespace, 'path');
    ink.setAttribute('class', 'slogan-ink-stroke');
    ink.setAttribute('mask', 'url(#slogan-ink-mask)');
    underline.append(ink);

    const resizeUnderline = () => {
      const width = slogan.getBoundingClientRect().width;
      const knot = width * 0.9;
      underline.setAttribute('viewBox', `0 0 ${width} 34`);
      pen.setAttribute('d',
        `M2 17 C${width * .13} 13 ${width * .24} 21 ${width * .38} 18 `
        + `C${width * .56} 14 ${width * .76} 20 ${knot - 3} 17 `
        + `C${knot - 12} 14 ${knot - 8} 3 ${knot - 1} 5 `
        + `C${knot + 9} 7 ${knot + 6} 19 ${knot - 3} 17 `
        + `C${knot + 7} 20 ${width - 12} 16 ${width - 2} 18`);

      // Build a varying-width ink silhouette; the original pen path reveals it.
      mask.setAttribute('width', width);
      const length = pen.getTotalLength();
      const count = Math.ceil(length / 1.5);
      const left = [];
      const right = [];
      for (let index = 0; index <= count; index++) {
        const progress = index / count;
        const distance = length * progress;
        const point = pen.getPointAtLength(distance);
        const before = pen.getPointAtLength(Math.max(0, distance - .5));
        const after = pen.getPointAtLength(Math.min(length, distance + .5));
        const dx = after.x - before.x;
        const dy = after.y - before.y;
        const magnitude = Math.hypot(dx, dy) || 1;
        const taper = Math.min(1, .2 + progress * 18, .2 + (1 - progress) * 16);
        const pressure = (.88 + .22 * Math.sin(progress * 17) + .08 * Math.sin(progress * 39)) * taper;
        left.push(`${(point.x - dy / magnitude * pressure).toFixed(2)},${(point.y + dx / magnitude * pressure).toFixed(2)}`);
        right.push(`${(point.x + dy / magnitude * pressure).toFixed(2)},${(point.y - dx / magnitude * pressure).toFixed(2)}`);
      }
      ink.setAttribute('d', 'M' + left.join(' L') + ' L' + right.reverse().join(' L') + ' Z');
    };
    new ResizeObserver(resizeUnderline).observe(slogan);
    resizeUnderline();
  }
  if (motionPreference.matches) return;

  slogan.classList.add('is-awaiting-entrance');
  let observer;
  let finished = false;

  function finishEntrance() {
    finished = true;
    observer?.disconnect();
    slogan.classList.remove('is-awaiting-entrance', 'is-entering');
    if (!motionPreference.matches) slogan.classList.add('is-ink-drawing');
    motionPreference.removeEventListener('change', handleMotionPreference);
  }

  function handleMotionPreference(event) {
    if (event.matches) finishEntrance();
  }

  motionPreference.addEventListener('change', handleMotionPreference);
  try {
    const fonts = await document.fonts.load('400 48px "LXGW WenKai Slogan"', '生命的意义，写在众生的笑脸上。');
    if (!fonts.length) {
      finishEntrance();
      return;
    }
  } catch {
    finishEntrance();
    return;
  }
  if (finished) return;

  slogan.querySelector('span + span').addEventListener('animationend', finishEntrance, { once: true });

  function enter() {
    observer?.disconnect();
    slogan.classList.add('is-entering');
  }

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) enter();
    }, { threshold: 0.1 });
    observer.observe(slogan);
  } else {
    enter();
  }
}

initializeSloganEntrance();
