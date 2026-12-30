(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ---------- 0. Общее управление движением ----------
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reducedMotion.matches;
  const motionBtn = $('#motionToggle');
  const motionIcon = $('.motion-icon', motionBtn);
  const motionLabel = $('.motion-label', motionBtn);
  const loopVideos = $$('video.auto-loop');

  function syncLoopVideos() {
    loopVideos.forEach(video => {
      if (paused) {
        video.pause();
      } else if (video.dataset.inView === 'true') {
        video.play().catch(() => {});
      }
    });
  }

  function applyPauseState() {
    document.body.classList.toggle('motion-paused', paused);
    motionBtn.setAttribute('aria-pressed', String(paused));
    motionIcon.textContent = paused ? '▶' : '❚❚';
    motionLabel.textContent = paused ? 'Пуск' : 'Пауза';
    motionBtn.setAttribute('aria-label', paused ? 'Возобновить движение и видео' : 'Остановить движение и видео');
    if (paused) stopPano();
    syncLoopVideos();
  }

  motionBtn.addEventListener('click', () => {
    paused = !paused;
    applyPauseState();
  });
  reducedMotion.addEventListener('change', event => {
    paused = event.matches;
    applyPauseState();
  });

  if ('IntersectionObserver' in window) {
    const vidObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const video = entry.target;
        video.dataset.inView = String(entry.isIntersecting);
        if (entry.isIntersecting && !paused) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.2 });
    loopVideos.forEach(video => vidObserver.observe(video));
  }

  // ---------- 1. Подсветка активной главы в шапке ----------
  const navLinks = $$('.chapter-nav a');
  const navSections = navLinks.map(link => $(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && navSections.length) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = '#' + entry.target.id;
        navLinks.forEach(link => link.classList.toggle('is-active', link.getAttribute('href') === id));
      });
    }, { rootMargin: '-30% 0px -55% 0px' });
    navSections.forEach(sec => sectionObserver.observe(sec));
  }

  // ---------- 2. Глава 01: Восемь поисков стиля ----------
  const STYLE_SERIES = {
    first: [
      {
        code: 'Проба 01',
        title: 'Смех',
        short: 'Смех',
        badge: '',
        img: 'media/style-01-laughter.webp',
        w: 1100, h: 414,
        note: 'По мотивам исходной открытки. Сохранены светлая бумага, крупный Санта, жест «коза» и гротескный смех'
      },
      {
        code: 'Проба 02 · Выбор для лимузина',
        title: 'Перо и акварель',
        short: 'Перо и акварель',
        badge: 'Выбрали',
        img: 'media/style-02-ink.webp',
        w: 1100, h: 414,
        note: 'Порывистый штрих, ломаные контуры и много нетронутой белой бумаги. Сохранили азарт открытки 2021 года без тяжёлой плотности'
      },
      {
        code: 'Проба 03',
        title: 'Ночная гуашь',
        short: 'Ночная гуашь',
        badge: '',
        img: 'media/style-03-midnight.webp',
        w: 1100, h: 414,
        note: 'Синий снег, янтарный свет из салона и крупные цветовые пятна. Эффектно как плакат, но тяжелее для белого почтового листа'
      }
    ],
    second: [
      {
        code: 'Упрощение 04',
        title: 'Плоская гуашь',
        short: 'Гуашь',
        badge: '',
        img: 'media/style-04-gouache.webp',
        w: 1100, h: 618,
        note: 'Самый лаконичный вариант без чёрной обводки: мгновенное разделение силуэтов, чёрный кот хорошо читается на светлом стекле'
      },
      {
        code: 'Упрощение 05',
        title: 'Линогравюра',
        short: 'Линогравюра',
        badge: '',
        img: 'media/style-05-linocut.webp',
        w: 1100, h: 618,
        note: 'Плакатный ручной эстамп в пять красок с глубокими чёрными окнами и вывороткой вокруг чёрного кота'
      },
      {
        code: 'Упрощение 06',
        title: 'Воздушная акварель',
        short: 'Акварель',
        badge: '',
        img: 'media/style-06-watercolor.webp',
        w: 1100, h: 618,
        note: 'Свободный книжный рисунок: мягкий графитный контур, прозрачные заливки и много воздуха между фигурами'
      },
      {
        code: 'Упрощение 07',
        title: 'Чистая линия',
        short: 'Чистая линия',
        badge: '',
        img: 'media/style-07-clearline.webp',
        w: 1100, h: 618,
        note: 'Эталонная анимационная читаемость: ровный чёрный контур без штрихового шума и звонкие локальные цвета'
      },
      {
        code: 'Упрощение 08',
        title: 'Восковой мелок',
        short: 'Мелок',
        badge: '',
        img: 'media/style-08-crayon.webp',
        w: 1100, h: 618,
        note: 'Самый тёплый книжный стиль из пятёрки — крупнее по штриху и контрастнее первых двух проб'
      }
    ]
  };

  const styleMainImg = $('#style-main-img');
  const styleMainCode = $('#style-main-code');
  const styleMainTitle = $('#style-main-title');
  const styleMainNote = $('#style-main-note');
  const styleStrip = $('#style-strip');
  const seriesTabs = $$('.series-tabs [role="tab"]');

  function selectStyleItem(item, index) {
    styleMainImg.src = item.img;
    styleMainImg.width = item.w;
    styleMainImg.height = item.h;
    styleMainImg.alt = `${item.title}: ${item.note}`;
    styleMainCode.textContent = item.code;
    styleMainTitle.textContent = item.title;
    styleMainNote.textContent = item.note;
    $$('.style-thumb', styleStrip).forEach((btn, i) => {
      btn.setAttribute('aria-pressed', String(i === index));
    });
  }

  function renderStyleSeries(key, defaultIdx = 0) {
    const items = STYLE_SERIES[key] || STYLE_SERIES.first;
    seriesTabs.forEach(tab => {
      tab.setAttribute('aria-selected', String(tab.dataset.series === key));
    });
    styleStrip.innerHTML = '';
    items.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'style-thumb';
      btn.setAttribute('aria-pressed', String(idx === defaultIdx));
      btn.innerHTML =
        `<img src="${item.img}" width="${item.w}" height="${item.h}" alt="" loading="lazy">` +
        `<span>${item.short}</span>` +
        (item.badge ? `<small>${item.badge}</small>` : '');
      btn.addEventListener('click', () => selectStyleItem(item, idx));
      styleStrip.append(btn);
    });
    selectStyleItem(items[defaultIdx] || items[0], defaultIdx);
  }

  seriesTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.series;
      renderStyleSeries(key, key === 'first' ? 1 : 0);
    });
  });
  renderStyleSeries('first', 1);

  // ---------- 3. Глава 02: Лимузин (Панорама + 9 остановок / Видео 42 с) ----------
  const limoTabs = $$('.limo-modes [role="tab"]');
  const panelPano = $('#panel-pano');
  const panelFilm = $('#panel-film');
  const limoFilm = $('#limoFilm');

  limoTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const mode = tab.dataset.limoMode;
      limoTabs.forEach(t => t.setAttribute('aria-selected', String(t === tab)));
      const showPano = mode === 'pano';
      panelPano.hidden = !showPano;
      panelFilm.hidden = showPano;
      if (showPano && limoFilm) limoFilm.pause();
      if (!showPano) stopPano();
    });
  });

  // В панораме машина едет вправо: справа кабина (01), слева багажник (09).
  const STOPS = [
    { num: '01', time: '3,8\u00a0с', count: '5\u00a0героев', title: 'Фотография', pos: 0.96, desc: 'Водитель смотрит на\u00a0дорогу. Эльф снимает Санту, оленя и\u00a0Снегурочку. Сорока ловит ленту снимков. Шарф впервые уходит с\u00a0плеч Снегурочки в\u00a0салон' },
    { num: '02', time: '7,7\u00a0с', count: '7\u00a0героев', title: 'Обед', pos: 0.84, desc: 'Три йольских брата, два ниссе, бабушка с\u00a0кашей и\u00a0изумлённый снегирь. Такса пытается дотянуться до\u00a0связки сосисок' },
    { num: '03', time: '11,7\u00a0с', count: '7\u00a0героев', title: 'Мандариновый концерт', pos: 0.72, desc: 'Снеговик, эльф, Санта с\u00a0тубой, дирижёр, певица в\u00a0костюме Санты, заяц и\u00a0лис. С\u00a0клавиш рояля летят мандарины. На\u00a0подножке дежурит мышь в\u00a0варежках' },
    { num: '04', time: '15,6\u00a0с', count: '7\u00a0героев', title: 'Ванна', pos: 0.60, desc: 'Ниссе, олень, Бефана, два Санты, Щелкунчик и\u00a0чёрный кот. Внизу три уточки плывут в\u00a0пузырях. Это продолжение выбранного рисунка' },
    { num: '05', time: '19,5\u00a0с', count: '5\u00a0героев', title: 'Коллекция Сант', pos: 0.49, desc: 'За\u00a0фонарём и\u00a0горой подарков машина продолжается. Герои в\u00a0колпаках от\u00a0горностая до\u00a0спящего великана. Портной на\u00a0пуговицах измеряет бороду' },
    { num: '06', time: '23,4\u00a0с', count: '7\u00a0героев', title: 'Трамплин', pos: 0.37, desc: 'Соломенный козёл, лошадка, два пряника и\u00a0три ряженых из\u00a0Аппенцелля. Лыжник летит между шляпами. Внизу пряничный спортсмен съезжает по\u00a0зелёно-белому шарфу' },
    { num: '07', time: '27,3\u00a0с', count: '7\u00a0героев', title: 'Тише', pos: 0.26, desc: 'Заяц, ударник, эльф, ангел, Дед Мороз и\u00a0дирижёр берегут сон медвежонка. Граммофон заткнули варежкой. Колокольчики крадутся в\u00a0тапках' },
    { num: '08', time: '31,3\u00a0с', count: '7\u00a0героев', title: 'Экспресс', pos: 0.14, desc: 'Трубочист, участница шествия со\u00a0звездой, кондитер, каталонское полено Тио, Мари Доминги, Оленцеро и\u00a0эльф. Белка догоняет поезд с\u00a0огромным мандарином' },
    { num: '09', time: '35,2\u00a0с', count: '6\u00a0героев', title: 'Последняя петля', pos: 0.02, desc: 'Уставший эльф, бабушка, оленёнок, лань и\u00a0медвежонок помогают Йольскому коту вязать шарф. Внизу котята гоняют клубки' }
  ];

  const panoViewport = $('#panoViewport');
  const panoRange = $('#panoRange');
  const panoPlay = $('#panoPlay');
  const panoGlyph = $('.play-glyph', panoPlay);
  const panoLabel = $('span:last-child', panoPlay);
  const stopsGrid = $('#stopsGrid');
  const stopMeta = $('#stopMeta');
  const stopTitle = $('#stopTitle');
  const stopDesc = $('#stopDesc');

  let panoRaf = 0;
  let panoLast = 0;
  let panoPlaying = false;
  let dragState = null;

  function maxScroll() {
    return Math.max(0, panoViewport.scrollWidth - panoViewport.clientWidth);
  }

  function updateStopByFraction(frac) {
    let best = 0;
    let bestDist = Infinity;
    STOPS.forEach((s, i) => {
      const dist = Math.abs(s.pos - frac);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    const s = STOPS[best];
    stopMeta.textContent = `${s.num} · ${s.time} · ${s.count} в\u00a0окнах`;
    stopTitle.textContent = s.title;
    stopDesc.textContent = s.desc;
    $$('.stop-btn', stopsGrid).forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === best)));
  }

  function syncRangeFromScroll() {
    const max = maxScroll();
    const frac = max > 0 ? panoViewport.scrollLeft / max : 1;
    panoRange.value = String(Math.round(frac * 1000));
    updateStopByFraction(frac);
  }

  function stopPano() {
    panoPlaying = false;
    if (panoRaf) {
      cancelAnimationFrame(panoRaf);
      panoRaf = 0;
    }
    panoPlay.setAttribute('aria-pressed', 'false');
    panoGlyph.textContent = '▶';
    panoLabel.textContent = 'Поехали!';
  }

  function stepPano(now) {
    if (!panoPlaying) return;
    if (!panoLast) panoLast = now;
    const dt = Math.min(0.05, (now - panoLast) / 1000);
    panoLast = now;
    const max = maxScroll();
    if (max <= 0) {
      stopPano();
      return;
    }
    // Автопроезд от кабины (справа) к багажнику (слева) — машина едет вправо.
    const speed = Math.max(120, max / 28);
    panoViewport.scrollLeft -= speed * dt;
    if (panoViewport.scrollLeft <= 1) {
      panoViewport.scrollLeft = 0;
      syncRangeFromScroll();
      stopPano();
      return;
    }
    syncRangeFromScroll();
    panoRaf = requestAnimationFrame(stepPano);
  }

  function startPano() {
    if (paused) {
      paused = false;
      applyPauseState();
    }
    if (panoViewport.scrollLeft <= 4) {
      panoViewport.scrollLeft = maxScroll();
    }
    panoPlaying = true;
    panoLast = 0;
    panoPlay.setAttribute('aria-pressed', 'true');
    panoGlyph.textContent = '❚❚';
    panoLabel.textContent = 'Стоп';
    panoRaf = requestAnimationFrame(stepPano);
  }

  panoPlay.addEventListener('click', () => {
    if (panoPlaying) stopPano();
    else startPano();
  });

  panoRange.addEventListener('input', () => {
    stopPano();
    const frac = Number(panoRange.value) / 1000;
    panoViewport.scrollLeft = maxScroll() * frac;
    updateStopByFraction(frac);
  });

  panoViewport.addEventListener('scroll', () => {
    if (!panoPlaying) syncRangeFromScroll();
  }, { passive: true });

  panoViewport.addEventListener('pointerdown', event => {
    stopPano();
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    dragState = { x: event.clientX, left: panoViewport.scrollLeft };
    panoViewport.setPointerCapture(event.pointerId);
  });
  panoViewport.addEventListener('pointermove', event => {
    if (!dragState) return;
    panoViewport.scrollLeft = dragState.left - (event.clientX - dragState.x);
  });
  panoViewport.addEventListener('lostpointercapture', () => { dragState = null; });

  STOPS.forEach((s, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stop-btn';
    btn.setAttribute('aria-pressed', String(idx === 0));
    btn.innerHTML = `<span class="mono">${s.num}</span><strong>${s.title}</strong>`;
    btn.addEventListener('click', () => {
      stopPano();
      const target = maxScroll() * s.pos;
      panoViewport.scrollTo({ left: target, behavior: paused ? 'auto' : 'smooth' });
      updateStopByFraction(s.pos);
    });
    stopsGrid.append(btn);
  });

  function initPanoPosition() {
    panoViewport.scrollLeft = maxScroll();
    syncRangeFromScroll();
  }
  window.addEventListener('load', initPanoPosition);
  window.addEventListener('resize', () => syncRangeFromScroll());
  initPanoPosition();

  // ---------- 4. Глава 04: Шторка Турции + Эволюция AR2 ----------
  const compareWrap = $('#ticketCompare');
  const compareRange = $('#compareRange');
  if (compareWrap && compareRange) {
    const syncCompare = () => compareWrap.style.setProperty('--pos', compareRange.value + '%');
    compareRange.addEventListener('input', syncCompare);
    syncCompare();
  }

  const AR_STEPS = {
    '1': {
      img: 'media/ar2-step1.webp',
      alt: 'NY-10: ранний кадр Саудовской Аравии с пледом в руках и сжавшимся от холода папой',
      note: 'Ранний вариант NY-10: мама разворачивает плед, папа сжался от\u00a0холода с\u00a0кофейником'
    },
    '2': {
      img: 'media/ar2-step2.webp',
      alt: 'NY-13: минивэн заполнен коврами и подушками, край рулона выступает над крышей',
      note: 'Переход на\u00a0новый состав в\u00a0NY-13: фонарь, ковры и\u00a0подушки, но\u00a0рулон сверху оторван от\u00a0салона'
    },
    '3': {
      img: 'media/ar2-step3.webp',
      alt: 'NY-16: рулон ковра уходит под крышу на одной оси и прячется за подушкой',
      note: 'Рулон ковра выровнен по\u00a0одной оси и\u00a0продолжается под\u00a0крышей за\u00a0подушкой'
    }
  };
  const arImg = $('#ar-img');
  const arNote = $('#ar-note');
  const arButtons = $$('[data-ar]');
  arButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const data = AR_STEPS[btn.dataset.ar];
      if (!data) return;
      arImg.src = data.img;
      arImg.alt = data.alt;
      arNote.textContent = data.note;
      arButtons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    });
  });

  // ---------- 5. Глава 05: Атлас 10 стран и 3 маршрутов ----------
  const COUNTRIES = {
    B: { name: 'Россия', title: 'А\u00a0дальше как?', img: 'media/story-ru.webp', w: 900, h: 386 },
    C: { name: 'Норвегия и\u00a0Швеция', title: 'Кашу маслом не\u00a0испортишь', img: 'media/story-no-se.webp', w: 900, h: 399 },
    E: { name: 'Швейцария', title: 'Новый год на\u00a0бис', img: 'media/story-ch.webp', w: 900, h: 435 },
    D: { name: 'Италия', title: 'Самый вкусный уголёк', img: 'media/story-it.webp', w: 900, h: 363 },
    F: { name: 'Испания', title: 'Песенка для\u00a0полена', img: 'media/story-es.webp', w: 900, h: 454 },
    G: { name: 'Великобритания', title: 'Письмо от\u00a0Санты', img: 'media/story-gb.webp', w: 900, h: 405 },
    H: { name: 'Исландия', title: 'Спасительные носки', img: 'media/story-is.webp', w: 900, h: 464 },
    TR2: { name: 'Турция', title: 'Счастье у\u00a0порога', img: 'media/story-tr.webp', w: 900, h: 442 },
    AR2: { name: 'Саудовская Аравия', title: 'Пикник в\u00a0свитерах', img: 'media/story-sa.webp', w: 900, h: 435 },
    IN1: { name: 'Индия', title: 'Борода знакомая', img: 'media/story-in.webp', w: 900, h: 441 }
  };

  const ROUTES = {
    ru: {
      direction: 'С\u00a0востока на\u00a0запад и\u00a0возвращение по\u00a0югу',
      desc: 'Первой едет Россия, затем Северная и\u00a0Западная Европа, а\u00a0в\u00a0финале\u00a0— Турция, Саудовская Аравия и\u00a0Индия',
      bridge: 'Мост: 10\u00a0машин',
      order: ['B', 'C', 'E', 'D', 'F', 'G', 'H', 'TR2', 'AR2', 'IN1']
    },
    en: {
      direction: 'Север → Западная Европа → Средиземноморье → Восток',
      desc: 'Начинаем с\u00a0Великобритании и\u00a0Исландии. Россия скрыта по\u00a0умолчанию и\u00a0возвращается во\u00a0втором этаже конструктора',
      bridge: 'Мост: 9\u00a0машин',
      order: ['G', 'H', 'C', 'E', 'F', 'D', 'TR2', 'AR2', 'IN1']
    },
    es: {
      direction: 'Зеркальный маршрут с\u00a0запада на\u00a0восток',
      desc: 'Открытку открывает Испания, затем Италия, Швейцария, север Европы, Россия и\u00a0южное крыло до\u00a0Индии',
      bridge: 'Мост: 10\u00a0машин',
      order: ['F', 'D', 'E', 'G', 'C', 'H', 'B', 'TR2', 'AR2', 'IN1']
    }
  };

  const routeTabs = $$('.route-switcher [role="tab"]');
  const routeDirection = $('#route-direction');
  const routeDesc = $('#route-desc');
  const routeBridge = $('#route-bridge');
  const atlasGrid = $('#atlasGrid');

  function renderRoute(key) {
    const r = ROUTES[key] || ROUTES.ru;
    routeTabs.forEach(tab => tab.setAttribute('aria-selected', String(tab.dataset.route === key)));
    routeDirection.textContent = r.direction;
    routeDesc.textContent = r.desc;
    routeBridge.textContent = r.bridge;
    atlasGrid.innerHTML = '';
    r.order.forEach((code, idx) => {
      const c = COUNTRIES[code];
      const card = document.createElement('article');
      card.className = 'paper-sheet atlas-card';
      card.innerHTML =
        `<div class="atlas-card-top"><span class="atlas-num">${String(idx + 1).padStart(2, '0')}</span><span class="mono">${code}</span></div>` +
        `<div class="atlas-img"><img src="${c.img}" width="${c.w}" height="${c.h}" loading="lazy" alt="${c.name}"></div>` +
        `<h3>${c.name}</h3>` +
        `<p>${c.title}</p>`;
      atlasGrid.append(card);
    });
  }

  routeTabs.forEach(tab => {
    tab.addEventListener('click', () => renderRoute(tab.dataset.route));
  });
  renderRoute('ru');

  // ---------- 6. Глава 06: Превью конструктора ----------
  const BUILDER_LABELS = {
    'builder': 'По-русски первой едет Россия',
    'builder-en': 'По-английски первой едет Великобритания',
    'builder-es': 'По-испански первой едет Испания',
    'builder-stories': 'Первая история\u00a0— Россия',
    'builder-moved': 'Теперь первыми едут Норвегия и\u00a0Швеция'
  };
  const builderImg = $('#builderImg');
  const builderStatus = $('#builderStatus');
  const shotButtons = $$('[data-shot]');
  const reorderBtn = $('#reorderBtn');
  let reorderTimer = 0;
  let moved = false;

  function showBuilder(shot) {
    builderImg.src = `media/${shot}.webp`;
    builderImg.alt = `Снимок конструктора: ${BUILDER_LABELS[shot]}`;
    builderStatus.textContent = BUILDER_LABELS[shot];
  }

  shotButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      clearTimeout(reorderTimer);
      moved = false;
      reorderBtn.textContent = 'Показать перестановку в\u00a0RU\u00a0↓';
      showBuilder(btn.dataset.shot);
      shotButtons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    });
  });

  reorderBtn.addEventListener('click', () => {
    clearTimeout(reorderTimer);
    shotButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.shot === 'builder')));
    moved = !moved;
    reorderBtn.textContent = moved ? 'Вернуть прежний порядок\u00a0↑' : 'Показать перестановку в\u00a0RU\u00a0↓';
    if (!moved) {
      showBuilder('builder-stories');
      return;
    }
    if (paused) {
      showBuilder('builder-moved');
      return;
    }
    showBuilder('builder-stories');
    reorderTimer = setTimeout(() => showBuilder('builder-moved'), 1100);
  });

  applyPauseState();
})();
