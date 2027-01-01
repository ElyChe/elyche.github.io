const $ = q => document.querySelector(q);
const all = q => Array.from(document.querySelectorAll(q));
const modal = $('#viewer');
const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
const pan = $('.pan'), slider = $('.tools input');
let progress = 1, hold = reducedMotion, drag = null, before = 0;

function move(v) {
    progress = Math.max(0, Math.min(1, v));
    slider.value = Math.round(progress * 420);
    pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) * progress;
}
function controls() {
    $('#drive').textContent = hold || progress <= 0 ? 'Поехали' : 'Пауза';
}
function update() {
    const d = document.documentElement;
    $('#progress').style.transform = 'scaleX(' + scrollY / Math.max(1, d.scrollHeight - innerHeight) + ')';
}
addEventListener('scroll', update, {passive: true});
addEventListener('resize', () => { move(progress); update(); });
move(1);

let inFrame = false;
const clips = all('main video');
const visible = new Set();

function sync() {
    for (const v of clips) {
        if (reducedMotion || modal.open || document.hidden || !visible.has(v)) {
            v.pause();
        } else if (v.paused) {
            v.muted = true;
            v.play().catch(() => {});
        }
    }
    controls();
}

const observer = new IntersectionObserver(items => {
    for (const {target, isIntersecting, intersectionRatio} of items) {
        const seen = isIntersecting && intersectionRatio > .08;
        if (target === pan) inFrame = seen;
        else if (seen) visible.add(target);
        else visible.delete(target);
    }
    sync();
}, {threshold: [0, .09]});

observer.observe(pan);
for (const v of clips) {
    v.muted = true;
    v.loop = true;
    observer.observe(v);
}
document.addEventListener('visibilitychange', sync);

function animate(t) {
    if (inFrame && !drag && !hold && progress > 0 && !modal.open && !document.hidden) {
        move(progress - Math.min(64, t - before) / 42000);
        if (!progress) controls();
    }
    before = t;
    requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

$('#drive').onclick = () => {
    if (!progress) { move(1); hold = false; }
    else hold = !hold;
    controls();
};
$('#restart').onclick = () => { move(1); hold = false; controls(); };
slider.oninput = () => { hold = true; move(+slider.value / 420); controls(); };
pan.onpointerdown = e => {
    drag = [e.clientX, progress];
    pan.setPointerCapture(e.pointerId);
};
pan.onpointermove = e => {
    if (!drag) return;
    move(drag[1] + (drag[0] - e.clientX) / (pan.scrollWidth - pan.clientWidth));
    hold = true;
    controls();
};
pan.onpointerup = pan.onpointercancel = () => { drag = null; };
pan.onkeydown = e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    hold = true;
    move(progress + (e.key === 'ArrowLeft' ? -.05 : .05));
    controls();
};

$('#picked').onclick = e => {
    const selected = $('#work').classList.toggle('filtered');
    e.currentTarget.setAttribute('aria-pressed', selected);
    e.currentTarget.textContent = selected ? 'Все варианты' : 'Только выбранные';
};

let gallery = [], n = 0;
function show(i) {
    n = (i + gallery.length) % gallery.length;
    const btn = gallery[n], source = btn.querySelector('img');
    $('#next').hidden = $('#back').hidden = gallery.length < 2;
    const item = source.cloneNode();
    item.loading = 'eager';
    $('#stage').replaceChildren(item);
    $('#caption').textContent = (btn.dataset.label || source.getAttribute('alt') || '') + '     ·     ' + (n + 1) + ' / ' + gallery.length;
}
all('.photo').forEach(b => b.onclick = () => {
    const holder = b.closest('.tri,.tiles,.drafts,.opening,.early-grid,.proto-pair,.goat-pair');
    gallery = holder ? Array.from(holder.querySelectorAll('.photo')).filter(j => j.offsetWidth) : [b];
    if (b.closest('.filtered')) gallery = all('.tiles .yes');
    show(gallery.indexOf(b));
    modal.showModal();
    sync();
});
$('#back').onclick = () => show(n - 1);
$('#next').onclick = () => show(n + 1);
$('#close').onclick = () => modal.close();
modal.onclose = () => { $('#stage').replaceChildren(); sync(); };
modal.onkeydown = e => {
    if (e.key === 'ArrowLeft') show(n - 1);
    if (e.key === 'ArrowRight') show(n + 1);
};
let startX;
modal.ontouchstart = e => startX = e.touches[0].clientX;
modal.ontouchend = e => {
    const diff = e.changedTouches[0].clientX - startX;
    if (Math.abs(diff) > 52) show(n - Math.sign(diff));
};

const email = $('#email');
email.onload = () => {
    const doc = email.contentDocument;
    const fit = () => {
        email.style.height = Math.ceil(doc.body.getBoundingClientRect().height) + 'px';
        update();
    };
    new ResizeObserver(fit).observe(doc.body);
    fit();
};
email.srcdoc = JSON.parse($('#maildoc').textContent);
sync();
update();
