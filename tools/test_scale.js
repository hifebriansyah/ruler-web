// node tools/test_scale.js : checks the screen table against the real width of some devices (mm, from the maker's pixels and ppi).
const assert = require('assert');
const { guess } = require('../js/scale.js');
const iPhone = 'iPhone', iPad = 'Macintosh', mac = 'Macintosh';
const width = (o) => { const g = guess({ touch: 0, ...o }); return [o.w / g.ppi * 25.4, g.sure]; };
for (const [name, o, mm, sure] of [
  ['iPhone 16 Pro', { w: 402, h: 874, dpr: 3, ua: iPhone }, 1206 / 460 * 25.4, true],
  ['iPhone 16 Pro, turned', { w: 874, h: 402, dpr: 3, ua: iPhone }, 2622 / 460 * 25.4, true],
  ['iPhone SE', { w: 375, h: 667, dpr: 2, ua: iPhone }, 750 / 326 * 25.4, true],
  ['iPhone 8 Plus', { w: 414, h: 736, dpr: 3, ua: iPhone }, 1080 / 401 * 25.4, true],
  ['iPad Pro 11', { w: 834, h: 1194, dpr: 2, ua: iPad, touch: 5 }, 1668 / 264 * 25.4, true],
  ['iPad mini 6', { w: 744, h: 1133, dpr: 2, ua: iPad, touch: 5 }, 1488 / 326 * 25.4, true],
  ['iPhone X or 13 mini', { w: 375, h: 812, dpr: 3, ua: iPhone }, 1125 / 460 * 25.4, false],
  ['MacBook Pro 14', { w: 1512, h: 982, dpr: 2, ua: mac }, 3024 / 254 * 25.4, false],
  ['MacBook Pro 14, more space', { w: 1800, h: 1169, dpr: 2, ua: mac }, 3024 / 254 * 25.4, false],
  ['unknown monitor', { w: 1920, h: 1080, dpr: 1, ua: 'Windows' }, 1920 / 96 * 25.4, false],
]) {
  const [got, s] = width(o);
  assert(Math.abs(got - mm) < 0.05 && s === sure, `${name}: ${got} mm, wanted ${mm}, sure ${s}`);
  console.log('ok', name, got.toFixed(1), 'mm wide', s ? '' : '(guess)');
}
