const APK = 'https://brpiiswndyqfvzxgdczk.supabase.co/storage/v1/object/public/app/Meghas-Library.apk?download=Meghas-Library.apk';
const $ = (id) => document.getElementById(id);
document.querySelectorAll('[data-apk]').forEach((link) => (link.href = APK));
fetch(APK.replace(/[^/]+$/, `latest.json?v=${Date.now()}`))
  .then((answer) => (answer.ok ? answer.json() : Promise.reject()))
  .then(({ version, size, notes }) => {
    document.querySelectorAll('[data-version]').forEach((at) => (at.textContent = version));
    document.querySelectorAll('[data-size]').forEach((at) => (at.textContent = `${Math.round(size / 1e6)} MB`));
    if (!notes?.length) return;
    $('news').replaceChildren(...notes.map((note) => Object.assign(document.createElement('li'), { textContent: note })));
  })
  .catch(() => {});

$('menu').addEventListener('click', (event) => event.target.closest('a') && $('menu').hidePopover());

{
  const stage = $('stage');
  const still = matchMedia('(prefers-reduced-motion: reduce), (hover: none)').matches;
  if (!still) {
    addEventListener('pointermove', (event) => {
      if (scrollY > innerHeight) return;
      const x = (event.clientX / innerWidth) * 2 - 1;
      const y = (event.clientY / innerHeight) * 2 - 1;
      stage.style.setProperty('--x', x.toFixed(3));
      stage.style.setProperty('--y', y.toFixed(3));
      stage.querySelectorAll('.organ').forEach((organ) => {
        organ.style.translate = `${-x * organ.dataset.deep}px ${-y * organ.dataset.deep}px`;
      });
    });
  }
}

{
  const subjects = [
    ['Anatomy', 'First prof', 'spine', '#ffc19a', ['Upper limb', 'Lower limb', 'Thorax', 'Head and neck', 'Neuroanatomy']],
    ['Physiology', 'First prof', 'heart', '#ff7096', ['Blood', 'Nerve and muscle', 'Cardiovascular system', 'Respiratory system', 'Renal system']],
    ['Biochemistry', 'First prof', 'dna', '#6fb0ff', ['Carbohydrates', 'Lipids', 'Enzymes', 'Vitamins', 'Molecular biology']],
    ['Pathology', 'Second prof', 'cell', '#c39bff', ['General pathology', 'Haematology', 'Systemic pathology']],
    ['Microbiology', 'Second prof', 'virus', '#3fe3a4', ['Immunology', 'Bacteriology', 'Virology', 'Parasitology', 'Mycology']],
    ['Pharmacology', 'Second prof', 'capsule', '#ff9a3d', ['Autonomic nervous system', 'Cardiovascular drugs', 'CNS drugs', 'Antimicrobials', 'Endocrine drugs']],
    ['Third prof', 'Four subjects', 'brain', '#ff7fc0', ['ENT', 'Ophthalmology', 'Community Medicine', 'Forensic Medicine']],
    ['Final prof', 'Five subjects', 'stethoscope', '#ffb05c', ['Medicine', 'Surgery', 'Obstetrics and Gynaecology', 'Paediatrics', 'Orthopaedics']],
  ];
  const picks = $('picks'), show = document.querySelector('.show'), section = $('library');
  picks.innerHTML = subjects
    .map(([name, , art, light], i) => `<button type="button" style="--c:${light}" aria-pressed="${i === 0}"><img src="img/${art}.webp" alt="" width="40" height="40">${name}</button>`)
    .join('');
  const choose = (index) => {
    const [name, prof, art, light, chapters] = subjects[index];
    [...picks.children].forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    section.style.setProperty('--c', light);
    $('organ').src = `img/${art}.webp`;
    $('sname').textContent = name;
    $('sprof').textContent = prof;
    $('chapters').innerHTML = chapters.map((chapter) => `<li>${chapter}</li>`).join('');
    show.classList.remove('in');
    void show.offsetWidth;
    show.classList.add('in');
  };
  [...picks.children].forEach((button, i) =>
    button.addEventListener('click', () => {
      choose(i);
      picks.scrollTo({ left: button.offsetLeft - (picks.clientWidth - button.offsetWidth) / 2, behavior: 'smooth' });
    }),
  );
  choose(0);
}

{
  const pen = (tip, body, band) =>
    `<svg viewBox="0 0 32 120" aria-hidden="true"><path d="M16 2 9 26h14z" fill="#8d8390"/><path d="M16 2l-3 10h6z" fill="${tip}"/><path d="M6 26h20v94H6z" fill="${body}"/><path d="M20 26h6v94h-6z" fill="#0002"/><path d="M6 40h20v8H6z" fill="${band}"/></svg>`;
  const marker = (ink) =>
    `<svg viewBox="0 0 32 120" aria-hidden="true"><path d="M9 14 23 4v20H9z" fill="${ink}"/><path d="M5 24h22v14H5z" fill="#6b626d"/><path d="M4 38h24v82H4z" fill="#fff3b8"/><path d="M21 38h7v82h-7z" fill="#0002"/><path d="M4 56h24v14H4z" fill="${ink}"/></svg>`;
  const eraser = '<svg viewBox="0 0 32 120" aria-hidden="true"><path d="M4 12q0-8 8-8h8q8 0 8 8v24H4z" fill="#ff9db8"/><path d="M4 36h24v84H4z" fill="#6674e0"/><path d="M4 36h24v8H4z" fill="#a9b2ff"/><path d="M21 44h7v76h-7z" fill="#0002"/></svg>';
  const tools = [
    { name: 'Red pen', ink: '#d62839', width: 0.0052, art: pen('#d62839', '#fbf4f6', '#d62839') },
    { name: 'Blue pen', ink: '#1d5fd6', width: 0.0052, art: pen('#1d5fd6', '#fbf4f6', '#1d5fd6') },
    { name: 'Highlighter', ink: '#ffe45c', width: 0.0255, light: true, art: marker('#ffe45c') },
    { name: 'Green highlighter', ink: '#a9efb8', width: 0.0255, light: true, art: marker('#8fe8a4') },
    { name: 'Eraser', rub: true, art: eraser },
    { name: 'IMP sticker', sticker: true, art: '<span>IMP</span>' },
  ];
  const reader = $('reader'), spread = $('spread'), thumbs = $('thumbs'), pens = $('pens'), seg = [...$('seg').children];
  const last = 12, tall = 2440 / 1560;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = matchMedia('(max-width: 680px)');
  const ink = (tool, points) => ({ tool: tools[tool], points });
  const line = (tool, from, to, y) => ink(tool, Array.from({ length: 40 }, (_, i) => [from + ((to - from) * i) / 39, y + Math.sin(i / 5) * 0.0008, 1]));
  const oval = (x, y, w, h) => ink(0, Array.from({ length: 46 }, (_, i) => [x + Math.cos(i / 6.6 - 2) * w, y + Math.sin(i / 6.6 - 2) * h, 0.8 + 0.4 * Math.sin(i / 9)]));
  const note = (text, x, y) => ({ text, points: [[x, y, 1]] });
  const tag = (label, color, x, y) => ({ label, color, points: [[x, y, 1]] });
  const marks = {
    2: [line(2, 0.075, 0.8778, 1.2753), oval(0.781, 0.605, 0.036, 0.082), line(0, 0.6168, 0.925, 1.4366), note('C5 + C6', 0.7, 0.98), note('upper trunk', 0.7, 1.03), tag('IMP', '#c62828', 0.112, 1.199), tag('PYQ 2024', '#1565c0', 0.235, 1.199)],
    3: [line(2, 0.2101, 0.6069, 0.2316), line(3, 0.0795, 0.5477, 0.283), line(2, 0.3325, 0.7356, 0.3093)],
    5: [tag('LAQ', '#6a1b9a', 0.74, 0.575)],
    6: [line(2, 0.4505, 0.9272, 1.1913), line(3, 0.4727, 0.925, 1.3186), note('ask in viva', 0.73, 0.38)],
  };
  let chosen = matchMedia('(pointer: coarse)').matches ? null : tools[0];
  let page = 2, two = true, turning = false, drawing = null, rubbing = '', swipe = null, past = [], show = null;

  const paintPage = (sheet) => {
    const canvas = sheet.querySelector('canvas'), paint = canvas.getContext('2d'), w = canvas.width, n = +sheet.dataset.page;
    paint.clearRect(0, 0, w, canvas.height);
    paint.lineCap = paint.lineJoin = 'round';
    let all = marks[n] ?? [];
    if (show) all = all.flatMap((mark) => (show.done.has(mark) ? mark : mark === show.mark ? { ...mark, points: mark.points.slice(0, show.upTo) } : []));
    if (drawing?.page === n) all = [...all, drawing];
    for (const layer of [true, false]) {
      for (const { tool, points } of all) {
        if (!tool || !!tool.light !== layer) continue;
        paint.strokeStyle = paint.fillStyle = tool.ink;
        paint.lineCap = layer ? 'butt' : 'round';
        if (points.length === 1) {
          paint.beginPath();
          paint.arc(points[0][0] * w, points[0][1] * w, (tool.width * w) / 2, 0, 7);
          paint.fill();
        } else if (layer) {
          paint.lineWidth = tool.width * w;
          paint.beginPath();
          points.forEach(([x, y]) => paint.lineTo(x * w, y * w));
          paint.stroke();
        } else {
          for (let i = 1; i < points.length; i++) {
            const [x0, y0] = points[i - 1], [x1, y1, press] = points[i], [xb, yb] = points[i - 2] ?? points[i - 1];
            paint.lineWidth = tool.width * w * press;
            paint.beginPath();
            paint.moveTo(((xb + x0) / 2) * w, ((yb + y0) / 2) * w);
            paint.quadraticCurveTo(x0 * w, y0 * w, ((x0 + x1) / 2) * w, ((y0 + y1) / 2) * w);
            if (i === points.length - 1) paint.lineTo(x1 * w, y1 * w);
            paint.stroke();
          }
        }
      }
    }
    sheet.querySelector('.stuck').innerHTML = all
      .filter(({ tool }) => !tool)
      .map(({ label, text, color, points: [[x, y]] }) =>
        `<${label ? 'b' : 'i'} style="left:${x * 100}%;top:${(y / tall) * 100}%;--k:${color ?? '#1d5fd6'}">${label ?? text}</${label ? 'b' : 'i'}>`)
      .join('');
  };
  const repaint = () => spread.querySelectorAll('.pg[data-page]').forEach(paintPage);

  const sizes = new ResizeObserver((entries) => {
    for (const { target: canvas } of entries) {
      const scale = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
      paintPage(canvas.parentNode);
    }
  });
  const makePage = (n, side) => {
    const sheet = document.createElement('div');
    sheet.className = `pg ${side}`;
    if (n < 1 || n > last) {
      sheet.classList.add('none');
      return sheet;
    }
    sheet.dataset.page = n;
    sheet.innerHTML = `<img src="book/${n}.webp" alt="Page ${n} of the book" width="1100" height="1721" draggable="false"><canvas></canvas><div class="stuck"></div>`;
    const canvas = sheet.querySelector('canvas');
    sizes.observe(canvas);
    listen(canvas, n);
    return sheet;
  };
  const pair = (n) => (n % 2 ? [n - 1, n] : [n, n + 1]);
  const seen = () => (two ? pair(page) : [page]);

  const settle = () => {
    spread.replaceChildren(...(two ? pair(page).map((n, i) => makePage(n, i ? 'r' : 'l')) : [makePage(page, 'one')]));
    const now = seen().filter((n) => n >= 1 && n <= last);
    $('where').textContent = now.length === 2 ? `Pages ${now[0]} and ${now[1]} of ${last}` : `Page ${now[0]} of ${last}`;
    [...thumbs.children].forEach((thumb, i) => {
      const on = now.includes(i + 1);
      if (on) thumb.setAttribute('aria-current', 'page');
      else thumb.removeAttribute('aria-current');
      thumb.classList.toggle('dot', !!marks[i + 1]?.length);
    });
    const thumb = thumbs.children[now[0] - 1];
    thumbs.scrollTo({ top: thumb.offsetTop - thumbs.clientHeight / 2 + thumb.clientHeight, behavior: calm ? 'auto' : 'smooth' });
    $('prev').disabled = now[0] === 1;
    $('next').disabled = now.at(-1) === last;
  };
  const go = async (to) => {
    to = Math.min(last, Math.max(1, to));
    if (turning || seen().includes(to)) return;
    finishShow();
    const ahead = to > page, [a, b] = pair(page), [c, d] = pair(to);
    turning = true;
    try {
      await Promise.all((two ? [c, d] : [to]).filter((n) => n >= 1 && n <= last).map((n) => Object.assign(new Image(), { src: `book/${n}.webp` }).decode())).catch(() => {});
      if (two && !calm) {
        const leaf = document.createElement('div');
        leaf.className = `leaf ${ahead ? 'r' : 'l'}`;
        const front = makePage(ahead ? b : a, 'face'), back = makePage(ahead ? c : d, 'face back');
        leaf.append(front, back);
        spread.replaceChildren(makePage(ahead ? a : c, 'l'), makePage(ahead ? d : b, 'r'), leaf);
        await leaf.animate([{ transform: 'rotateY(0)' }, { transform: `rotateY(${ahead ? -180 : 180}deg)` }], { duration: 720, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' }).finished;
      }
      page = to;
      settle();
      if (!two) {
        $('view').scrollTop = 0;
        if (!calm) spread.animate([{ opacity: 0, transform: `translateX(${ahead ? 40 : -40}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
      }
    } finally {
      turning = false;
    }
  };
  const step = (by) => go(two ? pair(page)[by > 0 ? 1 : 0] + by : page + by);
  const setTwo = (on) => {
    finishShow();
    two = on;
    reader.classList.toggle('single', !on);
    seg.forEach((button, i) => button.setAttribute('aria-pressed', !!i === on));
    settle();
  };

  const keep = (n) => (past = [...past.slice(-60), [n, marks[n] ?? []]]);
  function listen(canvas, n) {
    const at = (event) => {
      const box = canvas.getBoundingClientRect();
      const press = event.pointerType === 'pen' ? 0.4 + event.pressure * 1.6 : 1;
      return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.width, press];
    };
    const rub = ([x, y]) => {
      const all = marks[n] ?? [];
      const left = all.filter(({ tool, points }) => !points.some(([a, b]) => Math.hypot(a - x, b - y) < (tool ? 0.018 : 0.045)));
      if (left.length === all.length) return;
      if (rubbing === 'new') keep(n);
      rubbing = 'on';
      marks[n] = left;
      repaint();
    };
    canvas.addEventListener('pointerdown', (event) => {
      if (event.button > 0 || !event.isPrimary || turning) return;
      finishShow();
      const tool = chosen ?? (event.pointerType === 'pen' ? tools[0] : null);
      if (!tool) {
        swipe = event.clientX;
        return;
      }
      canvas.setPointerCapture(event.pointerId);
      const point = at(event);
      if (tool.rub) {
        rubbing = 'new';
        rub(point);
      } else if (tool.sticker) {
        keep(n);
        marks[n] = [...(marks[n] ?? []), { label: 'IMP', color: '#c62828', points: [point] }];
        repaint();
      } else {
        drawing = { tool, page: n, points: [point] };
        repaint();
      }
    });
    canvas.addEventListener('pointermove', (event) => {
      if (!event.isPrimary || (!drawing && !rubbing)) return;
      const steps = event.getCoalescedEvents?.() ?? [];
      for (const each of steps.length ? steps : [event]) {
        if (rubbing) rub(at(each));
        else drawing.points.push(at(each));
      }
      if (drawing) repaint();
    });
    const end = (event) => {
      if (swipe !== null && event.type === 'pointerup' && Math.abs(event.clientX - swipe) > 40) step(event.clientX < swipe ? 1 : -1);
      if (drawing) {
        keep(n);
        marks[n] = [...(marks[n] ?? []), drawing];
      }
      swipe = drawing = null;
      rubbing = '';
      repaint();
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  }

  const ghost = document.createElement('div');
  ghost.className = 'ghost';
  const finishShow = () => {
    if (!show) return;
    cancelAnimationFrame(show.frame);
    show = null;
    ghost.remove();
    repaint();
  };
  const startShow = () => {
    const queue = seen().flatMap((n) => (marks[n] ?? []).map((mark) => [n, mark]));
    let index = 0, began = performance.now();
    show.done = new Set();
    const tick = (now) => {
      const [n, mark] = queue[index], sheet = spread.querySelector(`[data-page="${n}"]`);
      const length = mark.tool ? 620 : 260, part = Math.min(1, (now - began) / length);
      show.mark = mark.tool ? mark : null;
      show.upTo = Math.max(1, Math.ceil(part * mark.points.length));
      const [x, y] = mark.points[Math.min(show.upTo, mark.points.length) - 1];
      if (mark.tool && ghost.dataset.name !== mark.tool.name) {
        ghost.dataset.name = mark.tool.name;
        ghost.innerHTML = mark.tool.art;
      }
      if (ghost.parentNode !== sheet) sheet.append(ghost);
      ghost.style.left = `${x * 100}%`;
      ghost.style.top = `${(y / tall) * 100}%`;
      if (part === 1) {
        show.done.add(mark);
        index++;
        began = now + 120;
      }
      paintPage(sheet);
      if (index === queue.length) finishShow();
      else show.frame = requestAnimationFrame(tick);
    };
    show.frame = requestAnimationFrame(tick);
  };

  thumbs.innerHTML = Array.from({ length: last }, (_, i) => `<button type="button" aria-label="Page ${i + 1}"><img src="book/t${i + 1}.webp" alt="" width="150" height="235" loading="lazy"><span>${i + 1}</span></button>`).join('');
  [...thumbs.children].forEach((thumb, i) => thumb.addEventListener('click', () => go(i + 1)));
  $('prev').addEventListener('click', () => step(-1));
  $('next').addEventListener('click', () => step(1));
  seg.forEach((button, i) => button.addEventListener('click', () => setTwo(!!i)));
  reader.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
  });
  narrow.addEventListener('change', () => setTwo(!narrow.matches));

  pens.innerHTML = tools.map(({ name, art, sticker }) => `<button type="button" class="${sticker ? 'st' : ''}" aria-label="${name}" title="${name}">${art}</button>`).join('');
  const hold = (tool) => {
    chosen = tool;
    [...pens.children].forEach((button, i) => button.setAttribute('aria-pressed', tools[i] === tool));
    spread.classList.toggle('held', !!tool);
  };
  [...pens.children].forEach((button, i) => button.addEventListener('click', () => hold(chosen === tools[i] ? null : tools[i])));
  $('undo').addEventListener('click', () => {
    finishShow();
    if (!past.length) return;
    const [n, before] = past.pop();
    marks[n] = before;
    if (seen().includes(n)) repaint();
    else go(n);
  });
  $('clear').addEventListener('click', () => {
    finishShow();
    for (const n of seen()) {
      if (!marks[n]?.length) continue;
      keep(n);
      marks[n] = [];
    }
    repaint();
  });
  hold(chosen);
  if (!calm) show = { done: new Set() };
  two = !narrow.matches;
  reader.classList.toggle('single', !two);
  seg.forEach((button, i) => button.setAttribute('aria-pressed', !!i === two));
  settle();
  if (show) {
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        if (show) startShow();
      },
      { threshold: 0.5 },
    );
    watch.observe($('view'));
  }
}

{
  const questions = [
    {
      ask: 'Which nerve is hurt by a fracture of the surgical neck of the humerus?',
      options: ['Radial nerve', 'Axillary nerve', 'Median nerve', 'Ulnar nerve'],
      right: 1,
      why: 'It winds around the surgical neck with the posterior circumflex humeral vessels, so a break there can injure it.',
      not: ['The radial nerve lies in the spiral groove. A fracture of the shaft would hurt it, not one of the neck.', '', 'The median nerve is at risk in front of the elbow, in a supracondylar fracture.', 'The ulnar nerve passes behind the medial epicondyle, far below the surgical neck.'],
    },
    {
      ask: 'Which drug reverses the effect of heparin?',
      options: ['Vitamin K', 'Naloxone', 'Protamine sulfate', 'Atropine'],
      right: 2,
      why: 'Protamine is strongly positive and heparin strongly negative. They bind, and heparin stops working.',
      not: ['Vitamin K reverses warfarin. It helps the liver make clotting factors again, and heparin does not act there.', 'Naloxone blocks opioid receptors. It is for morphine overdose.', '', 'Atropine blocks muscarinic receptors. It is used in organophosphate poisoning.'],
    },
    {
      ask: 'An inferior wall infarct is most often caused by a block in which artery?',
      options: ['Left anterior descending', 'Left main', 'Left circumflex', 'Right coronary'],
      right: 3,
      why: 'In most people the right coronary artery gives the posterior descending branch, which feeds the inferior wall.',
      not: ['The left anterior descending feeds the front wall and most of the septum, so its block gives an anterior infarct.', 'A block of the left main stem hits the front and side walls together.', 'The circumflex mainly feeds the side wall. It feeds the inferior wall only in the smaller group with a left dominant heart.', ''],
    },
  ];
  const quiz = $('quiz');
  let at = 0, right = 0, done = 0;
  const show = (picked) => {
    const { ask, options, right: answer, why, not } = questions[at];
    const open = picked === undefined, last = at === questions.length - 1;
    const looks = (i) => (open ? '' : i === answer ? 'ok' : i === picked ? 'no' : '');
    quiz.innerHTML = `<div><h3>${ask}</h3>${options
      .map((option, i) => `<button type="button" class="opt ${looks(i)}" ${open ? '' : 'disabled'}><i>${'ABCD'[i]}</i>${option}</button>`)
      .join('')}</div><div aria-live="polite">${
      open
        ? '<div class="wait"><p>Choose an answer to see why.</p></div>'
        : `${picked === answer ? '' : `<div class="why no"><b>Why not ${options[picked]}</b><p>${not[picked]}</p></div>`}<div class="why ok"><b>Why ${options[answer]}</b><p>${why}</p></div>`
    }</div><div class="foot"><p>Question ${at + 1} of ${questions.length}${done ? `. ${right} right, ${done - right} wrong so far` : ''}</p>${
      open ? '' : `<button type="button" class="btn small next">${last ? 'Start again' : 'Next question'}</button>`
    }</div>`;
    quiz.querySelectorAll('.opt').forEach((button, i) =>
      button.addEventListener('click', () => {
        done++;
        if (i === answer) right++;
        show(i);
        quiz.querySelector('.next').focus({ preventScroll: true });
        if (matchMedia('(max-width: 680px)').matches) quiz.querySelector('.why').scrollIntoView({ block: 'center', behavior: 'smooth' });
      }),
    );
    quiz.querySelector('.next')?.addEventListener('click', () => {
      at = last ? 0 : at + 1;
      if (last) right = done = 0;
      show();
      quiz.querySelector('.opt').focus({ preventScroll: true });
    });
  };
  show();
}

{
  const details = {
    Library: ['Sorted by prof, subject and chapter', '15 MBBS subjects ready, and your own with a picture that fits', 'Tells you when a PDF is already there', 'Add from the tablet, or share straight from WhatsApp', 'Uploads go on in the background, with a notification', 'Hold a PDF and drop it on another chapter'],
    Read: ['Two pages side by side on a tablet', 'Night pages with black paper, where pictures keep their colours', 'Opens at the page you left', 'Find a word in one PDF, or in all of them', 'Save pages with a note', 'Keep a PDF on the device for reading without internet'],
    Write: ['Pens, pencil, highlighters, eraser and ruler', 'Lines that follow the pressure of the pen', 'Arrows, boxes, circles, text, sticky notes and photos', 'Cover an answer and test yourself', 'IMP, PYQ, LAQ, SAQ, VIVA and your own stickers', 'Share a copy with your marks, or see the original'],
    Ask: ['Questions in Hindi or English, typed or spoken', 'Answers only from your own pages', 'A page number for every fact', 'Reads the words in scanned pages', 'Reads answers aloud'],
    Revise: ['Short notes in English or Hindi', 'MCQs with the reason for every wrong option', 'Flashcards that come back on the right day', 'A Revision PDF of all marked questions', 'What to revise today, on the home screen'],
    Safe: ['Your PDFs are in private storage, behind your login', 'The original file is never changed', 'Marks are saved on every device you sign in to'],
  };
  const list = $('list'), narrow = matchMedia('(max-width: 680px)');
  const fill = () => {
    list.innerHTML = Object.entries(details)
      .map(([name, items], i) => {
        const points = `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
        return narrow.matches
          ? `<details name="does" ${i ? '' : 'open'}><summary>${name}</summary>${points}</details>`
          : `<div><dt>${name}</dt><dd>${points}</dd></div>`;
      })
      .join('');
  };
  narrow.addEventListener('change', fill);
  fill();
}
