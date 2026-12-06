/* One-off: produce thinking.png for Mochi from the user's thinking-mode
   reference illustration. The reference has a plain WHITE background, so
   unlike the black-background design sheet we flood-fill the border-connected
   white region to alpha=0, then keep only the character component (the
   thought bubble and the loose question marks are separate components and
   are dropped — the site renders its own animated cloud bubble + question
   marks on top of the ORIGINAL character artwork). */
const sharp = require('sharp');

const SRC = 'C:/Users/USER/.ilmucode/cli/image-cache/sess_299e07a3-a394-4a07-b9c0-165687c5bc34/image-71afbecc40cfbfe4ab71adba70324bc9.png';
const OUT = 'C:/Users/USER/.ilmucode/workspace/default/Food-Recommender/public/mochi-assets/thinking.png';
const NEAR_WHITE = (r, g, b) => r > 232 && g > 232 && b > 232;

(async () => {
  const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, ch = info.channels;
  const bg = new Uint8Array(W * H);      // 1 = border-connected background

  // flood fill from every near-white border pixel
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

  // connected components among non-background pixels; keep the largest
  const label = new Int32Array(W * H).fill(0);
  let best = { size: 0, id: 0 };
  let next = 0;
  const sizes = [];
  for (let s = 0; s < W * H; s++) {
    if (bg[s] || label[s]) continue;
    next++; let count = 0;
    const q = [s]; label[s] = next;
    while (q.length) {
      const i = q.pop(); count++;
      const x = i % W;
      for (const n of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i >= W ? i - W : -1, i < W * (H - 1) ? i + W : -1]) {
        if (n >= 0 && !bg[n] && !label[n]) { label[n] = next; q.push(n); }
      }
    }
    sizes[next] = count;
    if (count > best.size) best = { size: count, id: next };
  }

  // bounding box of the character component
  let l = W, t = H, r = 0, b = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (label[i] === best.id) {
      if (x < l) l = x; if (x > r) r = x;
      if (y < t) t = y; if (y > b) b = y;
    }
  }
  console.log('components:', next, 'character size:', best.size, 'bbox:', { l, t, r, b });

  // write character pixels (with 6px padding) into a transparent canvas
  const pad = 6;
  const cw = r - l + 1 + pad * 2, chh = b - t + 1 + pad * 2;
  const out = Buffer.alloc(cw * chh * 4);
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
    const i = y * W + x;
    if (label[i] !== best.id) continue;
    const o = ((y - t + pad) * cw + (x - l + pad)) * 4;
    const p = i * ch;
    out[o] = data[p]; out[o + 1] = data[p + 1]; out[o + 2] = data[p + 2];
    // soften near-background edges: blend alpha by darkest channel distance
    const min = Math.min(data[p], data[p + 1], data[p + 2]);
    out[o + 3] = min > 245 ? 235 : 255;
  }
  await sharp(out, { raw: { width: cw, height: chh, channels: 4 } }).png().toFile(OUT);
  console.log('written', OUT, cw + 'x' + chh);
})();
