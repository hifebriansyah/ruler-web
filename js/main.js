'use strict';
const $ = id => document.getElementById(id);
const canvas = $('ticks'), pen = canvas.getContext('2d');
const CARD = { w: 85.6, h: 53.98 }; // mm; every bank card and ID card (ISO 7810 ID-1)
const guides = { a: 0, b: 50 };     // mm from zero
let scale, mm, wide, W, H, zero, end; // mm = CSS pixels in one millimetre
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function layout() {
  scale = Scale.get();
  mm = scale.ppi / 25.4;
  W = innerWidth; H = innerHeight;
  wide = W > H; // the ruler follows the longer side
  document.body.classList.toggle('wide', wide);
  document.body.classList.toggle('unsure', !scale.sure);
  const s = getComputedStyle($('safe')), px = side => parseFloat(s['padding' + side]) || 0;
  zero = (wide ? px('Left') : px('Top')) + 16;
  end = (wide ? W - px('Right') : H - px('Bottom')) - 8;
  for (const g in guides) guides[g] = clamp(guides[g], 0, longest());
  $('status').textContent = scale.mine ? 'You set this scale yourself.'
    : scale.sure ? `The scale is set for ${scale.from}.`
    : 'The scale is only a guess here. Check it with a bank card.';
  drawTicks();
  drawGuides();
  placeNumber();
}
const longest = () => Math.max(0, (end - zero) / mm);

function drawTicks() {
  const dpr = devicePixelRatio;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  pen.setTransform(dpr, 0, 0, dpr, 0, 0);
  pen.fillStyle = getComputedStyle(document.body).color;
  const across = wide ? H : W, crisp = v => Math.round(v * dpr) / dpr; // each tick is rounded alone, so errors never add up
  const tick = (at, len, far, thick) => {
    const p = crisp(at - thick / 2), q = far ? across - len : 0;
    wide ? pen.fillRect(p, q, thick, len) : pen.fillRect(q, p, len, thick);
  };
  const label = (text, at, off, far) => {
    const q = far ? across - off : off;
    pen.textBaseline = wide && far ? 'bottom' : 'top';
    pen.textAlign = !wide && far ? 'right' : 'left';
    wide ? pen.fillText(text, at + 4, q) : pen.fillText(text, q, at + 4); // beside the tick, so a red line never hides the number
  };
  const font = (weight, size) => { pen.font = `${weight} ${size}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`; };
  for (let i = 0; zero + i * mm <= end; i++) {
    const at = zero + i * mm;
    tick(at, i % 10 ? (i % 5 ? 14 : 23) : 34, false, i % 10 ? 1 : 1.5);
    if (i % 10 === 0) { font(600, 18); label(i / 10, at, 41, false); }
  }
  const part = scale.ppi / 16;
  for (let i = 0; zero + i * part <= end; i++) {
    const at = zero + i * part;
    tick(at, i % 16 === 0 ? 34 : i % 8 === 0 ? 27 : i % 4 === 0 ? 21 : i % 2 === 0 ? 15 : 9, true, i % 16 ? 1 : 1.5);
    if (i % 16 === 0) { font(600, 18); label(i / 16, at, 41, true); }
  }
  font(500, 13);
  // the units: next to the 0, or below it when the ruler lies flat
  if (wide) { label('cm', zero, 62, false); label('inch', zero, 62, true); }
  else { pen.fillStyle = getComputedStyle($('status')).color; label('cm', zero + 4, 56, false); label('inch', zero + 4, 56, true); }
}

/** Puts the big number in the middle of the largest free space, so that no line crosses it. */
function placeNumber() {
  const cuts = [zero, ...[guides.a, guides.b].map(g => zero + g * mm).sort((x, y) => x - y), end];
  let best = 0;
  for (let i = 1; i < 3; i++) if (cuts[i + 1] - cuts[i] > cuts[best + 1] - cuts[best] + 1) best = i;
  const middle = (cuts[best] + cuts[best + 1]) / 2;
  $('read').style.transform = wide ? `translate(${middle - W / 2}px, -50%)` : `translateY(calc(${middle - H / 2}px - 50%))`;
}

function inches(v) {
  const n = Math.round(v / 25.4 * 16), whole = Math.floor(n / 16);
  let top = n % 16, bottom = 16;
  while (top && top % 2 === 0) { top /= 2; bottom /= 2; }
  return `${whole || !top ? whole : ''}${whole && top ? ' ' : ''}${top ? `${top}/${bottom}` : ''} inch`;
}

function drawGuides() {
  for (const g in guides) {
    const at = zero + guides[g] * mm, el = $(g);
    el.style.transform = wide ? `translateX(${at}px)` : `translateY(${at}px)`;
    el.setAttribute('aria-orientation', wide ? 'horizontal' : 'vertical');
    el.setAttribute('aria-valuemin', 0);
    el.setAttribute('aria-valuemax', longest().toFixed(1));
    el.setAttribute('aria-valuenow', guides[g].toFixed(1));
    el.setAttribute('aria-valuetext', `${(guides[g] / 10).toFixed(2)} centimetres`);
  }
  const from = zero + Math.min(guides.a, guides.b) * mm, size = Math.abs(guides.a - guides.b);
  Object.assign($('span').style, wide
    ? { transform: `translateX(${from}px)`, width: `${size * mm}px`, height: '100%' }
    : { transform: `translateY(${from}px)`, height: `${size * mm}px`, width: '100%' });
  $('cm').innerHTML = `${(size / 10).toFixed(2)}<small>cm</small>`;
  $('inch').textContent = inches(size);
}

/** Calls move(distance in px, value at the start) while a finger or the mouse drags el. */
function drag(el, start, move, done = () => {}) {
  let id = null, from, value;
  el.addEventListener('pointerdown', e => {
    if (id !== null || e.button) return;
    id = e.pointerId; el.setPointerCapture(id); from = e; value = start();
  });
  el.addEventListener('pointermove', e => { if (e.pointerId === id) move(e, from, value); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, e => { if (e.pointerId === id) { id = null; done(); } });
}

for (const g in guides) {
  const put = v => { guides[g] = clamp(v, 0, longest()); drawGuides(); };
  // The line that was moved last lies on top, so two lines on one spot can always be pulled apart again.
  $(g).addEventListener('pointerdown', () => { $('a').style.zIndex = g === 'a' ? 2 : 1; $('b').style.zIndex = g === 'b' ? 2 : 1; });
  drag($(g), () => guides[g], (e, from, v) => put(v + (wide ? e.clientX - from.clientX : e.clientY - from.clientY) / mm), placeNumber);
  $(g).addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step) put(guides[g] + step * (e.shiftKey ? 10 : e.altKey ? 0.1 : 1));
    else if (e.key === 'Home') put(0);
    else if (e.key === 'End') put(longest());
    else return;
    placeNumber();
    e.preventDefault();
  });
}

// ---- check the scale with a card
let trial;
function tryScale(ppi) {
  trial = clamp(ppi, +$('size').min, +$('size').max);
  $('card').style.width = `${CARD.w * trial / 25.4}px`;
  $('card').style.height = `${CARD.h * trial / 25.4}px`;
  $('size').value = trial;
}
function close() { $('panel').hidden = true; layout(); $('check').focus({ preventScroll: true }); }
$('check').onclick = () => {
  $('panel').hidden = false;
  $('reset').hidden = !scale.mine;
  $('diagonal').hidden = Scale.inApp() || navigator.maxTouchPoints > 1;
  $('inches').value = '';
  tryScale(scale.ppi);
  $('save').focus({ preventScroll: true });
};
$('size').oninput = e => tryScale(+e.target.value);
const oneLine = () => 25.4 / CARD.h / devicePixelRatio; // moves the line by one real pixel
$('less').onclick = () => tryScale(trial - oneLine());
$('more').onclick = () => tryScale(trial + oneLine());
drag($('edge'), () => trial, (e, from, v) => tryScale(v + (e.clientY - from.clientY) * 25.4 / CARD.h));
$('inches').oninput = e => { const d = +e.target.value; if (d >= 3) tryScale(Math.hypot(screen.width, screen.height) / d); };
$('save').onclick = () => { Scale.set(trial); close(); };
$('cancel').onclick = close;
$('reset').onclick = () => { Scale.reset(); close(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('panel').hidden) close(); });

addEventListener('resize', layout);
new ResizeObserver(layout).observe($('safe'), { box: 'border-box' }); // the notch area can be known later than the page
addEventListener('focus', layout); // the window may be on another monitor now
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', layout);
document.addEventListener('gesturestart', e => e.preventDefault()); // no pinch zoom in Safari: it would break the scale
layout();
