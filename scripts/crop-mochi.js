/* One-off: crop the Mochi character expressions out of the reference sheet.
   Strategy: the sheet has a solid black background, characters are bright.
   1. Find bright (non-black) pixel clusters = character bounding boxes.
   2. Snap a square-ish crop around each cluster with padding.
   3. Set near-black pixels to transparent so the mascot floats on the site. */
const sharp = require('sharp');

const SRC = 'C:/Users/USER/.ilmucode/cli/image-cache/sess_1c4703de-2721-429f-98ba-113d0d9b6286/image-7219ba196834fc07a86c2f01a55bbfd8.png';
const OUT = 'C:/Users/USER/.ilmucode/workspace/default/Food-Recommender/public/mochi-assets';

const fs = require('fs');
fs.mkdirSync(OUT, { recursive: true });

async function main() {
  const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels } = info;
  console.log('image', W, 'x', H, 'channels', channels);

  // brightness map: pixel is "content" if max(r,g,b) > 60 (black bg = 0)
  const content = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const r = data[i * channels], g = data[i * channels + 1], b = data[i * channels + 2];
    if (Math.max(r, g, b) > 60) content[i] = 1;
  }

  // connected components (BFS, 4-neighbour) on the content mask
  const seen = new Uint8Array(W * H);
  const boxes = [];
  const queue = new Int32Array(W * H);
  for (let start = 0; start < W * H; start++) {
    if (!content[start] || seen[start]) continue;
    let head = 0, tail = 0;
    queue[tail++] = start; seen[start] = 1;
    let minX = W, maxX = 0, minY = H, maxY = 0, count = 0;
    while (head < tail) {
      const p = queue[head++];
      const x = p % W, y = (p / W) | 0;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      count++;
      if (x > 0 && content[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; queue[tail++] = p - 1; }
      if (x < W - 1 && content[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; queue[tail++] = p + 1; }
      if (y > 0 && content[p - W] && !seen[p - W]) { seen[p - W] = 1; queue[tail++] = p - W; }
      if (y < H - 1 && content[p + W] && !seen[p + W]) { seen[p + W] = 1; queue[tail++] = p + W; }
    }
    boxes.push({ minX, minY, maxX, maxY, count });
  }
  // keep substantial clusters (characters, not tiny stars/hearts)
  const big = boxes.filter(b => b.count > 2500).sort((a, b) => (a.minY - b.minY) || (a.minX - b.minX));
  console.log('clusters found:', boxes.length, '| big:', big.length);
  big.forEach((b, i) => console.log(i, 'x:' + b.minX + '-' + b.maxX, 'y:' + b.minY + '-' + b.maxY, 'px:' + b.count));
  return { big, W, H };
}

main().catch(console.error);
