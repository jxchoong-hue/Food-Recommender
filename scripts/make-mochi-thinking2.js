/* One-off: extract the thinking-mode reference into exact artwork pieces.
   The reference has a plain WHITE background, so we flood-fill the
   border-connected white region to alpha=0, then split the remaining pixels
   into connected components:
     - the Mochi character (largest)
     - the cloud thought bubble (second largest) — its baked-in text is
       erased back to the bubble's fill colour so the site can overlay
       live translated text (only the text changes with language)
     - the loose yellow question marks / exclamation marks (kept whole as
       decorations around the mascot, matching the reference layout)
   NOTE: the question/exclamation marks touch nothing else, so each loose
   symbol is its own component; we group all small ones into one spritesheet
   strip for compactness. */
const sharp = require('sharp');

const SRC = 'C:/Users/USER/.ilmucode/cli/image-cache/sess_299e07a3-a394-4a07-b9c0-165687c5bc34/image-7e669ed24035703534e0ba86b44931ca.png';
const OUT = 'C:/Users/USER/.ilmucode/workspace/default/Food-Recommender/public/mochi-assets';
const NEAR_WHITE = (r, g, b) => r > 232 && g > 232 && b > 232;

(async () => {
  const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, ch = info.channels;

  // 1) border-connected white background
  const bg = new Uint8Array(W * H);
  const stack = [];
  for (let x = 0; x < W; x++) { stack.push(x, x + (H - 1) * W); }
  for (let y = 0; y < H; y++) { stack.push(y * W, y * W + W - 1); }
  while (stack.length) {
    const i = stack.pop();
    if (i < 0 || i >= W * H || bg[i]) continue;
    const p = i * ch;
    if (!NEAR_WHITE(data[p], data[p + 1], data[p + 2])) continue;
    bg[i] = 1;
    const x = i % W;
    if (x > 0) stack.push(i - 1);
    if (x < W - 1) stack.push(i + 1);
    if (i >= W) stack.push(i - W);
    if (i < W * (H - 1)) stack.push(i + W);
  }

  // 2) connected components among non-background pixels
  var label = new Int32Array(W * H).fill(0);
  var comps = [];
  for (var s = 0; s < W * H; s++) {
    if (bg[s] || label[s]) continue;
    var id = comps.length + 1;
    var count = 0, l = W, t = H, r = 0, b = 0;
    var q = [s]; label[s] = id;
    while (q.length) {
      var i = q.pop(); count++;
      var x = i % W;
      var y_ = (i / W) | 0;
      if (x < l) l = x; if (x > r) r = x;
      if (y_ < t) t = y_; if (y_ > b) b = y_;
      var neighbors = [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i >= W ? i - W : -1, i < W * (H - 1) ? i + W : -1];
      for (var nI = 0; nI < 4; nI++) {
        var n = neighbors[nI];
        if (n >= 0 && !bg[n] && !label[n]) { label[n] = id; q.push(n); }
      }
    }
    comps.push({ id, count, l, t, r, b });
  }
  comps.sort((a, b2) => b2.count - a.count);
  console.log('components (desc by size):');
  comps.forEach(c => console.log('  id', c.id, 'size', c.count, 'bbox', { l: c.l, t: c.t, r: c.r, b: c.b }));

  // 3) write a component (or union) to a transparent PNG
  async function writeComponent(name, list, opts = {}) {
    const L = Math.min(...list.map(c => c.l)), T = Math.min(...list.map(c => c.t));
    const R = Math.max(...list.map(c => c.r)), B = Math.max(...list.map(c => c.b));
    const pad = opts.pad ?? 6;
    const cw = R - L + 1 + pad * 2, chh = B - T + 1 + pad * 2;
    const out = Buffer.alloc(cw * chh * 4);
    const wanted = new Set(list.map(c => c.id));
    for (let y = T; y <= B; y++) for (let x = L; x <= R; x++) {
      const i = y * W + x;
      if (!wanted.has(label[i])) continue;
      const o = ((y - T + pad) * cw + (x - L + pad)) * 4;
      const p = i * ch;
      out[o] = data[p]; out[o + 1] = data[p + 1]; out[o + 2] = data[p + 2];
      const min = Math.min(data[p], data[p + 1], data[p + 2]);
      out[o + 3] = min > 245 ? 235 : 255;
    }
    await sharp(out, { raw: { width: cw, height: chh, channels: 4 } }).png().toFile(OUT + '/' + name + '.png');
    console.log('written', name + '.png', cw + 'x' + chh, 'from', list.length, 'component(s)');
    return { L, T, R, B };
  }

  // 4) erase the bubble's baked-in text so the site can overlay live
  //    translated text (only the text changes with language). The text
  //    ("What should / I eat today?", two arched lines of white-cored
  //    letters with dark fringes) sits between the cloud's top outline
  //    (y < 50) and the food drawings (y > 228). Erase everything in the
  //    cloud component inside that band EXCEPT the border ring (pixels
  //    within 6px of the background stay, so the outline stays intact).
  const bubble = comps[1]; // second largest = cloud bubble
  const char = comps[0];   // largest = Mochi character
  const TEXT_BAND = { t: 50, b: 226, l: 660, r: 1240 };
  const fillR = 253, fillG = 246, fillB = 236; // cloud cream fill
  function bgWithin(x, y, rad) {
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      if (bg[ny * W + nx]) return true;
    }
    return false;
  }
  let erased = 0;
  for (let y = TEXT_BAND.t; y <= TEXT_BAND.b; y++) for (let x = TEXT_BAND.l; x <= TEXT_BAND.r; x++) {
    const i = y * W + x;
    if (label[i] !== bubble.id) continue;         // only inside the cloud
    if (bgWithin(x, y, 6)) continue;              // keep the outline ring
    const p = i * ch;
    data[p] = fillR; data[p + 1] = fillG; data[p + 2] = fillB;
    erased++;
  }
  console.log('text band pixels erased:', erased);

  await writeComponent('thinking', [char]);
  await writeComponent('thinking-bubble', [bubble]);
  // connecting circles: the reference's three tail rings under the cloud
  const tail = comps.find(c => c.count > 4000 && c.count < 6000 && c.l > 700);
  if (tail) await writeComponent('thinking-tail', [tail]);
  // remaining components = question/exclamation marks; keep each large enough
  const marks = comps.slice(2).filter(c => c.count > 60 && c !== tail);
  console.log('mark components kept:', marks.length);
  if (marks.length) await writeComponent('thinking-marks', marks);
  console.log('done.');
})();
