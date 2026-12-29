const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const toggle = $('.toggle');
const visible = new Set();
let paused = motion.matches;
let hold = false;
let runningFrame;
let previousTime;
let drag;

const panorama = $('.panorama');
const timeline = $('.timeline input');
const distance = () => panorama.scrollWidth - panorama.clientWidth;
let offset = 0;
function move(value) {
    offset = Math.max(0, Math.min(distance(), value));
    panorama.scrollLeft = -offset;
}
function ride(now) {
    const delta = Math.min(70, now - (previousTime || now));
    previousTime = now;
    move(offset + delta * distance() / 42000);
    if (offset < distance()) runningFrame = requestAnimationFrame(ride);
}
function startRide() {
    cancelAnimationFrame(runningFrame);
    previousTime = null;
    if (!hold && !paused && visible.has(panorama) && !document.hidden) {
        runningFrame = requestAnimationFrame(ride);
    }
}
function updateVideo(video) {
    if (paused || document.hidden || !visible.has(video)) {
        video.pause();
    } else {
        video.muted = true;
        video.play().catch(() => { video.controls = true; });
    }
}
function updatePlayback() {
    startRide();
    all('video').forEach(updateVideo);
    toggle.querySelector('span').textContent = paused ? 'Пуск' : 'Пауза';
    toggle.setAttribute('aria-label', paused ? 'Включить анимации' : 'Остановить все анимации');
    toggle.querySelector('path').setAttribute('d', paused ? 'M4 2L18 10 4 18Z' : 'M4 3H8V17H4ZM12 3H16V17H12Z');
}
const observer = new IntersectionObserver(entries => {
    for (const {target, intersectionRatio} of entries) {
        if (intersectionRatio >= 0.25) visible.add(target);
        else visible.delete(target);
        if (target === panorama) startRide();
        else updateVideo(target);
    }
}, {threshold: [0, 0.25]});
all('video, .panorama').forEach(node => observer.observe(node));
toggle.addEventListener('click', () => {
    paused = !paused;
    if (!paused) hold = false;
    updatePlayback();
});
motion.addEventListener('change', () => {
    paused = motion.matches;
    updatePlayback();
});
document.addEventListener('visibilitychange', updatePlayback);
function manual() {
    hold = true;
    cancelAnimationFrame(runningFrame);
}
$('.restart').addEventListener('click', () => {
    move(0);
    hold = false;
    paused = false;
    updatePlayback();
});
panorama.addEventListener('scroll', () => {
    timeline.value = 1000 * (1 + panorama.scrollLeft / Math.max(distance(), 1));
    if (hold) offset = -panorama.scrollLeft;
}, {passive: true});
panorama.addEventListener('keydown', manual);
panorama.addEventListener('wheel', event => {
    if (event.deltaX) manual();
}, {passive: true});
panorama.addEventListener('pointerdown', event => {
    manual();
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = {x: event.clientX, start: -panorama.scrollLeft};
    panorama.setPointerCapture(event.pointerId);
});
panorama.addEventListener('pointermove', event => {
    if (drag) move(drag.start + event.clientX - drag.x);
});
panorama.addEventListener('lostpointercapture', () => { drag = null; });
timeline.addEventListener('input', () => {
    manual();
    move(distance() * (1 - timeline.value / 1000));
});
updatePlayback();

// Индикатор проходит первый ромб до тезиса, второй — до готовых писем.
const track = $('#track');
const dot = $('#position');
const length = track.getTotalLength();
const boundary = $('#form');
function progress() {
    const middle = Math.max(1, boundary.offsetTop - innerHeight * 0.32);
    const full = document.documentElement.scrollHeight - innerHeight;
    const fraction = Math.max(0, Math.min(1, scrollY <= middle
        ? 0.5 * scrollY / middle
        : 0.5 + 0.5 * (scrollY - middle) / Math.max(1, full - middle)));
    const point = track.getPointAtLength(fraction * length);
    dot.setAttribute('cx', point.x);
    dot.setAttribute('cy', point.y);
    track.setAttribute('stroke-dashoffset', 1 - fraction);
}
window.addEventListener('scroll', progress, {passive: true});
window.addEventListener('resize', progress);
window.addEventListener('load', progress);
progress();

// На телефоне в каждой строке листа помещается по пять изображений.
const sheet = $('.sheet');
for (let i = 0; i < 20; i++) {
    const part = document.createElement('div');
    part.style.backgroundPosition = (i % 2 * 100) + '% ' + (Math.floor(i / 2) * 100 / 9) + '%';
    sheet.append(part);
}
sheet.classList.add('ready');

const labels = {
    'builder': 'По-русски первой едет Россия',
    'builder-en': 'По-английски первой едет Великобритания',
    'builder-es': 'По-испански первой едет Испания',
    'builder-stories': 'Первая история — Россия',
    'builder-moved': 'Теперь первыми едут Норвегия и Швеция'
};
const demo = $('#builder-img');
const reorder = $('.reorder');
const languages = all('.choices button');
let timer;
let moved = false;
function show(shot) {
    demo.src = 'media/' + shot + '.webp';
    demo.alt = 'Снимок конструктора. ' + labels[shot];
    $('#status').textContent = labels[shot];
}
function highlight(key) {
    languages.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.shot === key)));
}
languages.forEach(button => button.addEventListener('click', () => {
    clearTimeout(timer);
    moved = false;
    show(button.dataset.shot);
    highlight(button.dataset.shot);
    reorder.textContent = 'Переставить истории в русском письме ↓';
}));
reorder.addEventListener('click', () => {
    clearTimeout(timer);
    highlight('builder');
    moved = !moved;
    reorder.textContent = moved ? 'Вернуть прежний порядок ↑' : 'Переставить истории в русском письме ↓';
    if (!moved) return show('builder-stories');
    if (paused) return show('builder-moved');
    show('builder-stories');
    timer = setTimeout(() => show('builder-moved'), 1250);
});

// Перестроение зависит только от прокрутки, без перехвата жестов.
const route = $('.route');
const cars = all('.route figure');
function arrange() {
    const box = route.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    const ratio = paused ? 1 : Math.min(1, Math.max(0, (innerHeight * .87 - box.top) / (innerHeight * .7)));
    const eased = value => value * value * (3 - 2 * value);
    const down = eased(Math.min(1, ratio * 1.65));
    const across = eased(Math.max(0, (ratio - .27) / .73));
    const scale = Math.min(1, box.width * .31 / cars[0].offsetWidth);
    const size = scale + (1 - scale) * across;
    const step = cars[1].offsetTop - cars[0].offsetTop;
    cars.forEach((car, i) => {
        const x = (i - 1) * box.width / 3 * (1 - across);
        const y = -i * step * (1 - down);
        car.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + size + ')';
        car.querySelector('figcaption').style.opacity = Math.max(0, (across - .5) * 2);
    });
}
window.addEventListener('scroll', arrange, {passive: true});
window.addEventListener('resize', arrange);
window.addEventListener('load', arrange);
toggle.addEventListener('click', arrange);
motion.addEventListener('change', arrange);
arrange();
