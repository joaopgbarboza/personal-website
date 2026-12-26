{
  const $ = id => document.getElementById(id);
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* The two switches: each remembers what the visitor chose and opens the changed page as a circle from the button */
  const keep = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  let busy = false;
  const open = async (button, change) => {
    if (!document.startViewTransition || calm.matches) return change();
    const b = button.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const move = document.startViewTransition(change);
    move.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 550, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    await move.finished.catch(() => {});
  };

  /* Dark and light. The site opens in dark. */
  const mode = $('mode'), art = { dark: ['img/loop.jpg', 'img/rings.jpg'], light: ['img/loop-light.jpg', 'img/rings-light.jpg'] };
  const other = () => root.dataset.mode === 'light' ? 'dark' : 'light';
  const load = () => Promise.all(art[other()].map(src => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); }));
  const knob = to => { mode.dataset.at = to === 'light' ? 2 : 1; mode.setAttribute('aria-checked', to === 'light'); };
  const show = to => {
    if (to === 'light') root.dataset.mode = 'light'; else delete root.dataset.mode;
    knob(to);
    document.querySelector('meta[name="theme-color"]').content = to === 'light' ? '#ffffff' : '#0b0b0f';
  };
  mode.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    const to = other();
    knob(to);
    keep('mode', to);
    await Promise.race([load(), new Promise(r => setTimeout(r, 900))]);
    await open(mode, () => show(to));
    busy = false;
  });
  mode.addEventListener('pointerenter', load, { once: true });
  show(root.dataset.mode === 'light' ? 'light' : 'dark');

  /* English and Brazilian Portuguese. The page itself is in English and pt.js holds the Portuguese;
     these are the few English words that this script writes. */
  const EN = {
    'logo-before': '{name} logo, before the redesign.', 'logo-after': '{name} logo, after the redesign.',
    to: 'to', 'to-now': 'to', now: 'now',
    time: 'It is {time} in São Paulo.', switch: 'PT, mudar para português',
  };
  const PT = { ...EN, ...window.PT };
  let words = EN;

  /* Side menu */
  const drawer = $('drawer');
  $('menu-button').addEventListener('click', () => drawer.showModal());
  $('drawer-close').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', e => { if (e.target === drawer || e.target.closest('a')) drawer.close(); });

  /* Work: the list marks the project that is in view */
  const projects = [...document.querySelectorAll('.project')];
  const mark = () => {
    const middle = innerHeight * .55, on = projects.findLast(p => p.getBoundingClientRect().top < middle) ?? projects[0];
    for (const a of document.querySelectorAll('.names a')) a.hash === '#' + on.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  };
  /* the bar takes the colours of the lettering section while it lies over it */
  const bar = document.querySelector('.bar'), flip = document.querySelector('.flip');
  const cover = () => { const f = flip.getBoundingClientRect(), b = bar.offsetHeight / 2; bar.classList.toggle('over', f.top - 72 < b && f.bottom + 72 > b); };
  addEventListener('scroll', () => { mark(); cover(); }, { passive: true });
  mark();
  cover();
  const nameLogos = () => { for (const i of document.querySelectorAll('[data-logo]')) i.alt = words['logo-' + i.dataset.logo].replace('{name}', i.dataset.name); };

  /* Lettering: the row of pictures moves by swipe, by its scroll bar, with the arrow keys, or dragged with the mouse */
  const strip = $('strip');
  const places = () => {
    const pad = parseFloat(getComputedStyle(strip).scrollPaddingLeft) || 0;
    return [...strip.children].map(c => c.offsetLeft - strip.offsetLeft - pad);
  };
  const step = dir => {
    const left = strip.scrollLeft, at = places();
    const to = dir > 0 ? at.find(x => x > left + 4) : at.filter(x => x < left - 4).pop();
    strip.scrollTo({ left: to ?? (dir > 0 ? strip.scrollWidth : 0), behavior: calm.matches ? 'auto' : 'smooth' });
  };
  strip.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    step(e.key === 'ArrowRight' ? 1 : -1);
  });
  let held = null;
  strip.addEventListener('dragstart', e => e.preventDefault());
  strip.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button || e.offsetY > strip.clientHeight) return;
    held = { x: e.clientX, left: strip.scrollLeft };
    strip.setPointerCapture(e.pointerId);
    strip.classList.add('held');
  });
  strip.addEventListener('pointermove', e => { if (held) strip.scrollLeft = held.left + held.x - e.clientX; });
  const drop = () => {
    if (!held) return;
    held = null;
    const left = strip.scrollLeft, near = places().reduce((a, b) => Math.abs(b - left) < Math.abs(a - left) ? b : a);
    strip.scrollTo({ left: near, behavior: calm.matches ? 'auto' : 'smooth' });
    setTimeout(() => { if (!held) strip.classList.remove('held'); }, 500);
  };
  strip.addEventListener('pointerup', drop);
  strip.addEventListener('pointercancel', drop);

  /* Career: indent and bar in years, counted back from this month */
  const today = new Date(), now = today.getFullYear() * 12 + today.getMonth() + 1;
  const month = s => { const [y, m] = s.split('-').map(Number); return y * 12 + m; };
  const roles = [...$('time').querySelectorAll('li[data-from]')];
  for (const li of roles) {
    const end = li.dataset.to ? month(li.dataset.to) : now;
    li.style.setProperty('--a', ((now - end) / 12).toFixed(3));
    li.style.setProperty('--d', ((end - month(li.dataset.from) + 1) / 12).toFixed(3));
  }
  /* the dates of each role in words, from its data-from and data-to */
  const writeDates = () => {
    const name = new Intl.DateTimeFormat(root.lang, { month: 'short', timeZone: 'UTC' });
    const date = s => { const [y, m] = s.split('-'); return `${name.format(Date.UTC(y, m - 1))} ${y}`; };
    for (const li of roles) {
      const [start, to, end] = li.querySelector('.when').children;
      start.textContent = date(li.dataset.from).replace(/^./, c => c.toUpperCase());
      to.textContent = li.dataset.to ? words.to : words['to-now'];
      end.textContent = li.dataset.to ? date(li.dataset.to) : words.now;
    }
  };
  /* each label opens its year: the line on its left is 31 December */
  for (let y = today.getFullYear(); y >= 2014; y--) {
    const s = document.createElement('span');
    s.textContent = y;
    s.style.setProperty('--y', Math.max(0, (now - (y + 1) * 12) / 12).toFixed(3));
    $('years').append(s);
  }

  /* Time in São Paulo */
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
  const tick = () => { $('clock').textContent = ' ' + words.time.replace('{time}', time.format(new Date())); };
  setInterval(tick, 15000);

  /* The language switch */
  const lang = $('lang');
  const texts = [['t'], ['alt', 'alt'], ['label', 'aria-label']].flatMap(([kind, attribute]) =>
    [...document.querySelectorAll(`[data-${kind}]`)].map(el => ({
      english: attribute ? el.getAttribute(attribute) : el.textContent,
      portuguese: PT[el.dataset[kind]],
      write(text) { if (attribute) el.setAttribute(attribute, text); else el.textContent = text; },
    })));
  const speak = to => {
    const pt = to === 'pt';
    words = pt ? PT : EN;
    root.lang = pt ? 'pt-BR' : 'en';
    if (pt) root.dataset.lang = 'pt'; else delete root.dataset.lang;
    for (const text of texts) text.write((pt && text.portuguese) || text.english);
    lang.dataset.at = pt ? 2 : 1;
    lang.lang = pt ? 'en' : 'pt-BR';
    lang.setAttribute('aria-label', words.switch);
    nameLogos();
    writeDates();
    tick();
    root.classList.remove('wait');
  };
  /* the two languages have different lengths: what the visitor is reading stays where it is */
  const hold = change => {
    const top = el => el.getBoundingClientRect().top;
    const read = [...document.querySelectorAll('main :is(h1, h2, h3, p, dt, li, img)')].find(el => el.getBoundingClientRect().bottom > 80);
    const at = read && top(read);
    change();
    if (read) scrollBy({ top: top(read) - at, behavior: 'instant' });
  };
  const asked = () => /^#(pt|en)$/.exec(location.hash)?.[1];
  lang.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    const to = root.dataset.lang === 'pt' ? 'en' : 'pt';
    lang.dataset.at = to === 'pt' ? 2 : 1;
    keep('lang', to);
    if (asked()) try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    await open(lang, () => hold(() => speak(to)));
    busy = false;
  });
  /* #pt or #en at the end of the address opens that language */
  addEventListener('hashchange', () => { const to = asked(); if (to) { keep('lang', to); hold(() => speak(to)); } });
  if (asked()) keep('lang', asked());
  speak(root.dataset.lang === 'pt' ? 'pt' : 'en');
}
