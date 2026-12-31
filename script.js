const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lang = 'es';

/** Elige el texto según el idioma activo: tr({ es: '…', en: '…' }) */
const tr = (text) => text[lang];

/** Ejecuta fn una sola vez, cuando el elemento entra en pantalla. */
function onVisible(element, fn, threshold = 0.35) {
  const observer = new IntersectionObserver((entries) => {
    if (!entries.at(-1).isIntersecting) return;
    observer.disconnect();
    fn();
  }, { threshold });
  observer.observe(element);
}

/* ---------- Recorrido de los datos ---------- */

// Cada registro: [cargado, depurado, normalizado, ¿repetido?]. null = se descarta.
const RECORDS = [
  ['  alajuela ', 'alajuela', 'Alajuela', false],
  ['San Jose', 'San Jose', 'San José', false],
  ['ALAJUELA;', 'ALAJUELA', 'Alajuela', true],
  ['---', null, null, false],
  ['   liberia,', 'liberia', 'Liberia', false],
  ['SAN JOSÉ.', 'SAN JOSÉ', 'San José', true],
  ['Sta. Cruz', 'Sta. Cruz', 'Santa Cruz', false],
  ['Liberia', 'Liberia', 'Liberia', true],
];
const STEPS = [
  { es: 'Los archivos entran tal como vienen, con espacios de más, símbolos y filas sin datos.',
    en: 'Files come in as they are, with extra spaces, symbols and rows without data.' },
  { es: 'Se quitan los espacios y símbolos sobrantes, y se descartan las filas sin datos.',
    en: 'Extra spaces and symbols are removed, and rows without data are discarded.' },
  { es: 'Todo pasa a escribirse igual: mayúsculas, tildes y abreviaturas.',
    en: 'Everything is written the same way: capitals, accents and abbreviations.' },
  { es: 'Ya escritos igual, los repetidos se reconocen y queda uno solo.',
    en: 'Now that they match, repeated records are recognized and only one stays.' },
  { es: 'Los registros quedan en la base de datos, listos para la gestión y los reportes.',
    en: 'Records are stored in the database, ready for management and reports.' },
];

const recordItems = RECORDS.map(() => {
  const item = document.createElement('li');
  item.append(document.createElement('span'));
  $('#records').append(item);
  return item;
});
const stepButtons = $$('#steps button');
let step = 0;
let autoplay;

function renderStep() {
  let left = 0;
  RECORDS.forEach(([loaded, cleaned, normalized, repeated], i) => {
    const gone = (step >= 1 && cleaned === null) || (step >= 3 && repeated);
    if (!gone) left += 1;
    const item = recordItems[i];
    item.classList.toggle('gone', gone);
    item.classList.toggle('dup', step === 2 && repeated);
    item.classList.toggle('ready', step === 4 && !gone);
    item.setAttribute('aria-hidden', String(gone));
    item.firstChild.textContent = [loaded, cleaned, normalized][Math.min(step, 2)] ?? loaded;
  });
  stepButtons.forEach((button, i) => {
    button.classList.toggle('done', i <= step);
    if (i === step) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  $('#steps').style.setProperty('--progress', step / (STEPS.length - 1));
  $('#step-name').textContent = stepButtons[step].querySelector('span').textContent;
  $('#step-text').textContent = tr(STEPS[step]);
  $('#count').textContent = left;
  $('#count-label').textContent = tr({ es: 'registros', en: 'records' });
}

stepButtons.forEach((button, i) => button.addEventListener('click', () => {
  clearInterval(autoplay);
  step = i;
  renderStep();
}));
if (!calm) {
  onVisible($('#flow'), () => {
    autoplay = setInterval(() => {
      step += 1;
      renderStep();
      if (step === STEPS.length - 1) clearInterval(autoplay);
    }, 2200);
  }, 0.5);
}
onVisible($('#compare'), () => $('#compare').classList.add('in'));

/* ---------- Pantalla ilustrativa de Fundora ---------- */

let paid = false;
let message = null;

function renderMock() {
  $('#mk-total').textContent = paid ? '₡60 000' : '₡85 000';
  $('#mk-internet').classList.toggle('paid', paid);
  $('#pay-ok').textContent = paid ? tr({ es: 'Deshacer', en: 'Undo' }) : tr({ es: 'Pagar', en: 'Pay' });
  $('#pay-no').textContent = tr({ es: 'Pagar', en: 'Pay' });
  $('#mk-msg').textContent = message ? tr(message) : '';
}
$('#pay-ok').addEventListener('click', () => {
  paid = !paid;
  message = paid
    ? { es: 'Internet pagado. Se descontó de la cuenta.', en: 'Internet paid. It was deducted from the account.' }
    : { es: 'Pago deshecho. El dinero volvió a la cuenta.', en: 'Payment undone. The money is back in the account.' };
  renderMock();
});
$('#pay-no').addEventListener('click', () => {
  message = { es: 'Pago bloqueado: dejaría el saldo en negativo.', en: 'Payment blocked: it would leave a negative balance.' };
  renderMock();
  if (!calm) {
    $('#mk-console').animate(
      [0, -6, 6, -4, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })), 320);
  }
});

/* ---------- Habilidades ---------- */

const CENTER = { es: 'la práctica en el CNDTCG', en: 'the CNDTCG internship' };
const VET = { es: 'el sistema de la veterinaria', en: 'the veterinary system' };
const LAB = { es: 'el laboratorio experimental del TEC', en: 'the TEC experimental laboratory' };
const OPERATOR = { es: 'el laboratorio de cómputo del TEC', en: 'the TEC computing laboratory' };
const SUPPORT = { es: 'el soporte de TI', en: 'IT support' };
const STUDIES = { es: 'proyectos de la carrera', en: 'university projects' };
const FUNDORA = { es: 'Fundora', en: 'Fundora' };

const SKILLS = [
  [{ es: 'Lenguajes', en: 'Languages' }, {
    TypeScript: [CENTER, VET], JavaScript: [CENTER, FUNDORA], Python: [LAB, STUDIES],
    'C#': [VET, STUDIES], Java: [STUDIES], C: [STUDIES], 'C++': [STUDIES] }],
  [{ es: 'Interfaz', en: 'Frontend' }, {
    Angular: [CENTER, VET], React: [FUNDORA], 'Tailwind CSS': [FUNDORA] }],
  [{ es: 'Servidor', en: 'Backend' }, {
    'Express.js': [CENTER, FUNDORA], '.NET Core': [VET, STUDIES], 'Spring Boot': [STUDIES], 'APIs REST': [CENTER, VET, FUNDORA] }],
  [{ es: 'Bases de datos', en: 'Databases' }, {
    PostgreSQL: [CENTER, VET, FUNDORA], MySQL: [LAB], MongoDB: [STUDIES], Firebase: [STUDIES] }],
  [{ es: 'Infraestructura', en: 'Infrastructure' }, {
    Docker: [CENTER, FUNDORA], 'GitHub Actions': [CENTER, VET, FUNDORA], PowerShell: [CENTER, VET, SUPPORT],
    Linux: [OPERATOR, STUDIES], Azure: [STUDIES] }],
  [{ es: 'Datos', en: 'Data' }, {
    Pandas: [LAB], 'Power BI': [LAB], Tableau: [LAB], Metabase: [CENTER] }],
  [{ es: 'Calidad y equipo', en: 'Quality and teamwork' }, {
    Postman: [CENTER], Jest: [CENTER], xUnit: [VET], Jira: [CENTER, OPERATOR], Scrum: [CENTER, VET] }],
];
let openSkill = 'PostgreSQL';

const displayName = (name) => (name === 'APIs REST' ? tr({ es: name, en: 'REST APIs' }) : name);
function joinPlaces(places) {
  return new Intl.ListFormat(lang, { type: 'conjunction' }).format(places.map(tr));
}
function renderSkills() {
  $('#skills').replaceChildren(...SKILLS.map(([group, skills]) => {
    const row = document.createElement('div');
    row.className = 'skill-row';
    const title = document.createElement('h3');
    title.textContent = tr(group);
    const chips = document.createElement('div');
    chips.className = 'chips';
    for (const name of Object.keys(skills)) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.textContent = displayName(name);
      chip.dataset.skill = name;
      chip.addEventListener('click', () => { openSkill = openSkill === name ? null : name; updateSkills(); });
      chips.append(chip);
    }
    const where = document.createElement('p');
    where.className = 'where';
    where.setAttribute('aria-live', 'polite');
    chips.append(where);
    row.append(title, chips);
    return row;
  }));
  updateSkills();
}
function updateSkills() {
  $$('.skill-row').forEach((row, i) => {
    const skills = SKILLS[i][1];
    row.querySelectorAll('button').forEach((chip) =>
      chip.setAttribute('aria-pressed', String(chip.dataset.skill === openSkill)));
    const where = row.querySelector('.where');
    where.textContent = openSkill in skills
      ? `${displayName(openSkill)}: ${tr({ es: 'lo he usado en', en: 'used in' })} ${joinPlaces(skills[openSkill])}.`
      : '';
  });
}

/* ---------- Contacto ---------- */

const EMAIL = 'jesusg.corderodiaz@gmail.com';
let copied = false;
const renderCopy = () => {
  $('#copy').textContent = copied
    ? tr({ es: 'Correo copiado', en: 'Email copied' })
    : tr({ es: 'Copiar correo', en: 'Copy email' });
};
$('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(EMAIL);
  } catch {
    location.href = `mailto:${EMAIL}`;
    return;
  }
  copied = true;
  renderCopy();
  setTimeout(() => { copied = false; renderCopy(); }, 2000);
});

/* ---------- Idioma ---------- */

const CV = {
  es: 'cv/Jesus_Cordero_Diaz_CV_Desarrollador_de_Software.pdf',
  en: 'cv/Jesus_Cordero_Diaz_CV_Software_Developer.pdf',
};
const translatable = $$('[data-t]').map((element) => [element, element.textContent]);

function setLanguage(next) {
  lang = next;
  document.documentElement.lang = lang;
  document.title = tr({ es: 'Jesús Cordero Díaz, desarrollador full stack', en: 'Jesús Cordero Díaz, full stack developer' });
  translatable.forEach(([element, spanish]) => {
    element.textContent = lang === 'en' ? EN[element.dataset.t] : spanish;
  });
  $('#lang').textContent = tr({ es: 'English', en: 'Español' });
  $('#lang').lang = lang === 'es' ? 'en' : 'es';
  $('#cv').href = CV[lang];
  renderStep();
  renderMock();
  renderSkills();
  renderCopy();
}
$('#lang').addEventListener('click', () => {
  setLanguage(lang === 'es' ? 'en' : 'es');
  renderDotsInfo();
  try { localStorage.setItem('lang', lang); } catch { /* sin almacenamiento */ }
});
let saved = null;
try { saved = localStorage.getItem('lang'); } catch { /* sin almacenamiento */ }
setLanguage(saved === 'en' ? 'en' : 'es');

/* ---------- Menú y sección actual ---------- */

const toggleMenu = (open) => {
  $('#nav').classList.toggle('open', open);
  $('#menu-btn').setAttribute('aria-expanded', String(open));
};
$('#menu-btn').addEventListener('click', () => toggleMenu(!$('#nav').classList.contains('open')));
$('#nav').addEventListener('click', () => toggleMenu(false));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') toggleMenu(false); });

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const link = $(`#nav a[href="#${entry.target.id}"]`);
    if (link) link.classList.toggle('current', entry.isIntersecting);
  });
}, { rootMargin: '-45% 0px -54% 0px' });
$$('main > section').forEach((section) => sectionObserver.observe(section));

$$('[data-reveal]').forEach((element) => onVisible(element, () => element.classList.add('in'), 0.12));
onVisible($('#timeline'), () => $('#timeline').classList.add('in'), 0.15);

/* ---------- Puntos del inicio: del desorden al orden, y luego a las siglas ---------- */

// [siglas que dibujan los puntos, nombre que se lee debajo]
const WORDS = [
  ['TS', 'TypeScript'], ['JS', 'JavaScript'], ['ANG', 'Angular'], ['JSX', 'React'],
  ['C#', '.NET Core'], ['SQL', 'PostgreSQL'], ['DK', 'Docker'], ['PD', 'Pandas'],
  ['API', 'Postman'], ['JCD', 'Jesús Cordero Díaz'],
];
const GRID = -1;
const REACH = 90; // distancia a la que el puntero aparta los puntos
const FRAME = 1000 / 60;
const EXTRA = 0.7; // puntos adicionales, escondidos sobre la cuadrícula hasta formar siglas

const canvas = $('#dots');
const ctx = canvas.getContext('2d');
let area = null;
let dots = [];
let baseRadius = 5;
let gap = 32;
let word = GRID;
let pointer = null;
let frame = null;
let lastTime = 0;
let timer = null;
let heroVisible = true;
let paused = false;

function layoutDots() {
  const { width, height } = canvas.getBoundingClientRect();
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const wide = width > 832;
  gap = wide ? 32 : 20;
  baseRadius = wide ? 5 : 3.4;
  area = wide
    ? { x: width * 0.6, y: height * 0.14, w: width * 0.35, h: height * 0.66 }
    : { x: 22, y: height - 212, w: width - 44, h: 142 };
  const cols = Math.floor(area.w / gap) + 1;
  const rows = Math.floor(area.h / gap) + 1;
  const cells = cols * rows;
  const first = dots.length === 0 && !calm;
  dots = [];
  for (let i = 0; i < cells * (1 + EXTRA); i += 1) {
    const extra = i >= cells;
    const cell = extra ? Math.floor((i - cells) / EXTRA) % cells : i;
    const accent = ((cell % cols) + Math.floor(cell / cols) * 2) % 5 === 0;
    const gridX = area.x + (cell % cols) * gap;
    const gridY = area.y + Math.floor(cell / cols) * gap;
    dots.push({
      gridX, gridY, homeX: gridX, homeY: gridY,
      x: first ? area.x + (Math.random() * 1.3 - 0.2) * area.w : gridX,
      y: first ? area.y + (Math.random() * 1.3 - 0.15) * area.h : gridY,
      vx: 0, vy: 0,
      wait: first ? Math.round(30 + Math.random() * 70) : 0,
      extra, accent,
      glow: accent ? 1 : 0, // 0 = gris, 1 = turquesa
      alpha: 1,
      radius: baseRadius,
    });
  }
  showWord(GRID);
}

/**
 * Decide qué puntos dibujan el texto: los adicionales y los de la cuadrícula que
 * quedarían debajo de las letras. El resto se queda en su lugar, en gris.
 */
function sampleText(text) {
  const sheet = document.createElement('canvas');
  sheet.width = Math.ceil(area.w);
  sheet.height = Math.ceil(area.h);
  const pen = sheet.getContext('2d', { willReadFrequently: true });
  const font = (size) => `800 ${size}px Bricolage, sans-serif`;
  const setFont = (size) => {
    pen.font = font(size);
    if ('letterSpacing' in pen) pen.letterSpacing = `${size * 0.05}px`;
  };
  setFont(100);
  const box = pen.measureText(text);
  const tall = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
  const size = 100 * Math.min((sheet.width * 0.88) / box.width, (sheet.height * 0.8) / tall);
  setFont(size);
  const real = pen.measureText(text);
  pen.fillText(text, (sheet.width - real.width) / 2,
    (sheet.height + real.actualBoundingBoxAscent - real.actualBoundingBoxDescent) / 2);
  const { data } = pen.getImageData(0, 0, sheet.width, sheet.height);

  const pointsEvery = (step) => {
    const points = [];
    for (let y = step / 2; y < sheet.height; y += step) {
      for (let x = step / 2; x < sheet.width; x += step) {
        if (data[(Math.floor(y) * sheet.width + Math.floor(x)) * 4 + 3] > 128) {
          points.push([area.x + x, area.y + y]);
        }
      }
    }
    return points;
  };

  const outline = pointsEvery(6);
  const margin = gap * 0.6;
  const movers = dots.filter((dot) => dot.extra
    || outline.some(([x, y]) => Math.hypot(x - dot.gridX, y - dot.gridY) < margin));
  let step = 5;
  let points = pointsEvery(step);
  while (points.length > movers.length) {
    step += 0.5;
    points = pointsEvery(step);
  }
  return { points, step, movers };
}

/** Manda cada punto a su lugar en la cuadrícula o en las siglas indicadas. */
function showWord(index) {
  word = index;
  dots.forEach((dot) => {
    dot.homeX = dot.gridX;
    dot.homeY = dot.gridY;
    dot.targetGlow = word === GRID && dot.accent ? 1 : 0;
    dot.targetAlpha = word === GRID ? 1 : 0.7;
    dot.targetRadius = baseRadius;
  });
  if (word !== GRID) {
    const { points, step, movers } = sampleText(WORDS[word][0]);
    // Ordenar ambos de izquierda a derecha evita que todos se crucen a la vez.
    const order = movers
      .map((dot) => [dot, dot.x + (Math.random() - 0.5) * area.w * 0.25])
      .sort((a, b) => a[1] - b[1]);
    points.sort((a, b) => a[0] - b[0]);
    order.forEach(([dot], i) => {
      const [x, y] = points[Math.floor((i * points.length) / order.length)];
      dot.homeX = x;
      dot.homeY = y;
      dot.targetGlow = 1;
      dot.targetAlpha = 1;
      dot.targetRadius = Math.min(baseRadius * 1.2, step * 0.42);
    });
  }
  renderDotsInfo();
  wake();
}

function schedule() {
  clearTimeout(timer);
  if (calm || paused || !heroVisible) return;
  const pause = word === GRID ? 3800 : word === WORDS.length - 1 ? 5000 : 2800;
  timer = setTimeout(nextWord, pause);
}
function nextWord() {
  showWord(word === WORDS.length - 1 ? GRID : word + 1);
  schedule();
}

function renderDotsInfo() {
  $('#dots-name').textContent = word === GRID
    ? (calm ? '' : tr({ es: 'Toque los puntos', en: 'Tap the dots' }))
    : WORDS[word][1];
  $('#dots-pause').textContent = paused ? tr({ es: 'Reanudar', en: 'Resume' }) : tr({ es: 'Pausar', en: 'Pause' });
}

/** Avanza la animación un paso fijo. Devuelve true si algo sigue en movimiento. */
function moveDots() {
  let moving = false;
  for (const dot of dots) {
    if (dot.wait > 0) {
      dot.wait -= 1;
      moving = true;
    } else {
      dot.vx = (dot.vx + (dot.homeX - dot.x) * 0.014) * 0.85;
      dot.vy = (dot.vy + (dot.homeY - dot.y) * 0.014) * 0.85;
      if (pointer) {
        const dx = dot.x - pointer.x;
        const dy = dot.y - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < REACH) {
          const push = (1 - distance / REACH) * 2.4;
          dot.vx += (dx / distance) * push;
          dot.vy += (dy / distance) * push;
        }
      }
    }
    dot.x += dot.vx;
    dot.y += dot.vy;
    dot.glow += (dot.targetGlow - dot.glow) * 0.08;
    dot.alpha += (dot.targetAlpha - dot.alpha) * 0.08;
    dot.radius += (dot.targetRadius - dot.radius) * 0.08;
    const away = Math.hypot(dot.homeX - dot.x, dot.homeY - dot.y);
    if (away > 0.2 || Math.abs(dot.vx) + Math.abs(dot.vy) > 0.05 || Math.abs(dot.targetGlow - dot.glow) > 0.02) moving = true;
  }
  return moving;
}

function paintDots() {
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const dot of [...dots].sort((a, b) => a.targetGlow - b.targetGlow)) {
    const circle = new Path2D();
    circle.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
    ctx.globalAlpha = dot.alpha;
    ctx.fillStyle = '#5f7a92';
    ctx.fill(circle);
    if (dot.glow > 0.02) {
      ctx.globalAlpha = dot.alpha * dot.glow;
      ctx.fillStyle = '#34d1c6';
      ctx.fill(circle);
    }
  }
}

function tick(now) {
  // Pasos fijos: se ve a la misma velocidad en pantallas de 60, 120 o 144 Hz.
  if (!lastTime || now - lastTime > 100) lastTime = now - FRAME;
  let moving = true;
  while (now - lastTime >= FRAME) {
    moving = moveDots();
    lastTime += FRAME;
  }
  paintDots();
  frame = heroVisible && (moving || pointer) ? requestAnimationFrame(tick) : null;
  if (!frame) lastTime = 0;
}
function wake() {
  if (!frame && heroVisible) frame = requestAnimationFrame(tick);
}

const place = (event) => {
  const box = canvas.getBoundingClientRect();
  return { x: event.clientX - box.left, y: event.clientY - box.top };
};

$('#dots-pause').addEventListener('click', () => {
  paused = !paused;
  renderDotsInfo();
  schedule();
});

if (calm) {
  $('#dots-pause').hidden = true;
} else {
  const hero = $('#inicio');
  hero.addEventListener('pointermove', (event) => { pointer = place(event); wake(); });
  ['pointerleave', 'pointercancel'].forEach((name) =>
    hero.addEventListener(name, () => { pointer = null; }));
  hero.addEventListener('pointerup', (event) => { if (event.pointerType !== 'mouse') pointer = null; });

  canvas.addEventListener('click', (event) => {
    const { x, y } = place(event);
    const inside = x > area.x - 40 && x < area.x + area.w + 40 && y > area.y - 40 && y < area.y + area.h + 40;
    if (!inside) return;
    nextWord();
    dots.forEach((dot) => {
      const dx = dot.x - x;
      const dy = dot.y - y;
      const distance = Math.hypot(dx, dy) || 1;
      const push = 900 / (distance + 60);
      dot.vx += (dx / distance) * push;
      dot.vy += (dy / distance) * push;
    });
  });
  new IntersectionObserver((entries) => {
    heroVisible = entries.at(-1).isIntersecting; // el último aviso es el vigente
    if (heroVisible) wake();
    schedule();
  }).observe(canvas);
}

let lastWidth = innerWidth;
addEventListener('resize', () => {
  if (innerWidth === lastWidth) return; // la barra del navegador móvil cambia solo el alto
  lastWidth = innerWidth;
  layoutDots();
  schedule();
});

// La presentación se salta con cualquier toque, tecla o desplazamiento.
const introDone = new Promise((resolve) => {
  const root = document.documentElement;
  if (!root.classList.contains('intro-on')) { resolve(); return; }
  const skips = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  const finish = () => {
    skips.forEach((name) => removeEventListener(name, finish));
    root.classList.remove('intro-on');
    resolve();
  };
  skips.forEach((name) => addEventListener(name, finish, { passive: true }));
  $('#opening').addEventListener('animationend', (event) => { if (event.animationName === 'intro-out') finish(); });
  setTimeout(finish, 2600);
});
Promise.allSettled([introDone, document.fonts.load('800 100px Bricolage')]).then(() => {
  layoutDots();
  schedule();
});
