const view = document.querySelector('.viewport');
const panorama = view.querySelector('img');
const slider = document.querySelector('.controls input');
const play = document.querySelector('.play');
const span = () => view.scrollWidth - view.clientWidth;
let running = false;
let frame;
let drag = null;

// Вёрстка начинается у правого края, где сидит водитель.
function move(distance) {
    view.scrollLeft = -Math.min(span(), Math.max(0, distance));
}

function stop() {
    running = false;
    cancelAnimationFrame(frame);
    play.setAttribute('aria-pressed', 'false');
    play.setAttribute('aria-label', 'Пустить лимузин');
    play.querySelector('span').textContent = 'Поехали!';
    play.querySelector('path').setAttribute('d', 'M5 2L18 10L5 18Z');
}

play.addEventListener('click', () => {
    if (running) return stop();
    if (-view.scrollLeft >= span() - 1) move(0);
    running = true;
    play.setAttribute('aria-pressed', 'true');
    play.setAttribute('aria-label', 'Остановить лимузин');
    play.querySelector('span').textContent = 'Пауза';
    play.querySelector('path').setAttribute('d', 'M4 2H8V18H4ZM12 2H16V18H12Z');
    const start = performance.now();
    const offset = -view.scrollLeft;
    function ride(now) {
        const distance = offset + (now - start) * span() / 42000;
        move(distance);
        if (distance >= span()) return stop();
        frame = requestAnimationFrame(ride);
    }
    frame = requestAnimationFrame(ride);
});

view.addEventListener('scroll', () => {
    slider.value = 1000 * (1 + view.scrollLeft / Math.max(1, span()));
}, {passive: true});
slider.addEventListener('input', () => {
    stop();
    move((1 - slider.value / 1000) * span());
});
view.addEventListener('pointerdown', e => {
    stop();
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = {x: e.clientX, distance: -view.scrollLeft};
    view.setPointerCapture(e.pointerId);
});
view.addEventListener('pointermove', e => {
    if (drag) move(drag.distance + e.clientX - drag.x);
});
view.addEventListener('lostpointercapture', () => { drag = null; });
view.addEventListener('wheel', stop, {passive: true});
view.addEventListener('keydown', stop);
document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
});
document.querySelector('.find').addEventListener('click', () => {
    stop();
    const end = parseFloat(getComputedStyle(panorama).marginRight);
    move(panorama.clientWidth * 0.254 + end - view.clientWidth / 2);
    view.scrollIntoView({block: 'center'});
});

function selectFrom(group, render) {
    const options = document.querySelectorAll(group + ' button');
    options.forEach(button => button.addEventListener('click', () => {
        options.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
        render(button);
    }));
}
const sample = document.getElementById('sample');
const subject = sample.alt.split('. ')[1];
selectFrom('.picks', button => {
    const title = button.getAttribute('aria-label');
    sample.src = button.querySelector('img').src;
    sample.alt = title + '. ' + subject;
    document.getElementById('technique').textContent = title;
});
const car = document.getElementById('bodywork');
const family = car.alt;
selectFrom('.tabs', button => {
    car.src = 'art/' + button.dataset.car + '.webp';
    car.alt = button.dataset.car === 'empty' ? 'Зелёный седан с пустым салоном' : family;
});
const compare = document.querySelector('.compare');
const split = compare.querySelector('input');
function updateSplit() {
    compare.style.setProperty('--split', split.value + '%');
    split.setAttribute('aria-valuetext', 'Было ' + split.value + '%, стало ' + (100 - split.value) + '%');
}
split.addEventListener('input', updateSplit);
updateSplit();

const film = document.getElementById('film');
if (film.dataset.film) {
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('aria-label', 'Первый проезд лимузина, 42 секунды без звука');
    video.src = film.dataset.film;
    video.addEventListener('error', () => video.remove());
    film.append(video);
}
