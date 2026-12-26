{
  /* The glass in the opening is made of letters: every cell of the picture becomes a letter of Prosto One in the colour
     of the glass, a heavy letter where it is bright. Around the symbol the photograph itself shows (see .photo in site.css). */
  const LETTERS = 'rilIctjfLTzJvsxFnuaCeoYEhkZbpdqyPGgVSUXKAHmDORwBQNWM';   // from light to heavy
  const root = document.documentElement, hero = document.getElementById('top'), canvas = document.getElementById('letters'), photo = document.getElementById('photo');
  const ctx = canvas.getContext('2d'), small = document.createElement('canvas'), pick = small.getContext('2d', { willReadFrequently: true });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pictures = {};
  const light = () => root.dataset.mode === 'light';
  let cells = [], w = 9, h = 12;

  const chance = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const put = (cell, luck) => {
    const n = Math.round(cell.weight * (LETTERS.length - 1) + (luck - .5) * 9);
    ctx.fillStyle = cell.ink;
    ctx.fillText(LETTERS[Math.min(LETTERS.length - 1, Math.max(0, n))], cell.x, cell.y);
  };

  const draw = () => {
    const picture = pictures[light() ? 'light' : 'dark'];
    if (!picture?.naturalWidth) return;
    const H = hero.getBoundingClientRect(), G = photo.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    if (!H.width || !G.width) return;
    w = Math.max(7, G.width / 146); h = w * 1.34;
    const across = Math.round(G.width / w), down = Math.round(G.height / h), gx = G.left - H.left, gy = G.top - H.top;
    small.width = across; small.height = down;
    pick.drawImage(picture, 0, 0, across, down);
    const px = pick.getImageData(0, 0, across, down).data;
    canvas.width = Math.round(H.width * dpr); canvas.height = Math.round(H.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `${(w * .98).toFixed(2)}px "Prosto One"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    /* no letters behind the small text, and fewer of them close to it */
    const quiet = [...hero.querySelectorAll('.lead > *, .acts > *')].map(e => e.getBoundingClientRect())
      .map(r => ({ l: r.left - H.left - 16, t: r.top - H.top - 10, r: r.right - H.left + 16, b: r.bottom - H.top + 10 }));
    cells = [];
    for (let r = 0; r * h < H.height; r++) for (let c = 0; c * w < H.width; c++) {
      const x = (c + .5) * w, y = (r + .5) * h, u = (x - gx) / G.width, v = (y - gy) / G.height, luck = chance(c * 57 + r * 131);
      if (u < -.16 || u > 1 || v < 0 || v > 1.2) continue;
      /* the picture ends at its left and lower edges: there the glass comes apart into loose letters */
      const whole = Math.min(ease(-.16, .2, u), u < .25 ? 1 - ease(.8, 1.2, v) : v > 1 ? 0 : 1);
      const free = Math.min(...quiet.map(q => Math.hypot(Math.max(q.l - x, 0, x - q.r), Math.max(q.t - y, 0, y - q.b))));
      if (luck > whole || chance(c * 29 + r * 73) * 72 >= free) continue;
      const at = 4 * (Math.min(down - 1, Math.floor(v * down)) * across + Math.min(across - 1, Math.max(0, Math.floor(u * across))));
      const rgb = [px[at], px[at + 1], px[at + 2]], weight = light() ? (255 - Math.min(...rgb)) / 255 : Math.max(...rgb) / 255;
      if (weight < (light() ? .06 : .11)) continue;
      const cell = { x, y, weight: Math.min(1, weight * 1.1), ink: `rgb(${rgb.map(n => Math.min(255, n * (light() ? .8 : 1.18)) | 0).join(' ')})` };
      cells.push(cell);
      put(cell, chance(c * 91 + r * 17));
    }
    hero.classList.add('lettered');
  };

  const fetchPicture = async () => {
    const name = light() ? 'light' : 'dark';
    if (!pictures[name]) {
      const picture = pictures[name] = new Image();
      picture.src = name === 'light' ? 'img/loop-light.jpg' : 'img/loop.jpg';
    }
    await Promise.all([pictures[name].decode(), document.fonts.load('12px "Prosto One"')]);
  };
  /* if the browser refuses to read the picture, the whole photograph simply stays */
  const start = () => fetchPicture().then(draw).catch(() => {});
  new MutationObserver(() => { if (pictures[light() ? 'light' : 'dark']?.complete) try { draw(); } catch {} else start(); }).observe(root, { attributeFilter: ['data-mode', 'data-lang'] });
  let later;
  new ResizeObserver(() => { clearTimeout(later); later = setTimeout(start, 120); }).observe(hero);
  start();

  /* a few letters change now and then, while the opening is in view */
  let seen = true;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(hero);
  setInterval(() => {
    if (!seen || document.hidden || calm.matches || !cells.length) return;
    for (let n = cells.length * .006; n > 0; n--) {
      const cell = cells[Math.random() * cells.length | 0];
      ctx.clearRect(cell.x - w / 2, cell.y - h / 2, w, h);
      put(cell, Math.random());
    }
  }, 90);

  /* under the pointer the photograph turns into letters, and the letters into the photograph */
  if (matchMedia('(hover: hover)').matches) {
    let x = 0, y = 0, tx = 0, ty = 0, moving = 0;
    const follow = () => {
      const near = calm.matches ? 1 : .2;
      x += (tx - x) * near; y += (ty - y) * near;
      photo.style.setProperty('--x', `${x.toFixed(1)}px`); photo.style.setProperty('--y', `${y.toFixed(1)}px`);
      moving = Math.hypot(tx - x, ty - y) > .4 ? requestAnimationFrame(follow) : 0;
    };
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const G = photo.getBoundingClientRect(), first = !tx && !ty;
      tx = e.clientX - G.left; ty = e.clientY - G.top;
      if (first) { x = tx; y = ty; }
      moving ||= requestAnimationFrame(follow);
    });
    hero.addEventListener('pointerleave', () => { tx = ty = 0; cancelAnimationFrame(moving); moving = 0; photo.style.removeProperty('--x'); photo.style.removeProperty('--y'); });
  }
}
