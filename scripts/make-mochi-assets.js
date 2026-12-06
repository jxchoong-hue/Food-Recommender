/* One-off: produce the final transparent Mochi expression assets.
   Crops come from the reference sheet's detected clusters (see the
   debug-c*.png identification pass). The sheet's solid black background
   becomes alpha=0 so the mascot floats cleanly on the site.
   Labels/banners below each character are excluded by cropping just the
   character region of each cluster. */
const sharp = require('sharp');
const fs = require('fs');

const SRC = 'C:/Users/USER/.ilmucode/cli/image-cache/sess_1c4703de-2721-429f-98ba-113d0d9b6286/image-7219ba196834fc07a86c2f01a55bbfd8.png';
const OUT = 'C:/Users/USER/.ilmucode/workspace/default/Food-Recommender/public/mochi-assets';
fs.mkdirSync(OUT, { recursive: true });

// [name, left, top, width, height] — character regions only (labels cropped out)
const CROPS = [
  ['happy',      608, 96, 238, 240],   // expression 1 (row 1, col 1)
  ['surprised',  862, 95, 194, 230],   // expression 2 (row 1, col 2)
  ['love',       1083, 95, 221, 230],  // expression 3 (row 1, col 3)
  ['sad',        593, 385, 239, 240],  // expression 4 (row 2, col 1)
  ['sleepy',     849, 380, 212, 250],  // expression 5 (row 2, col 2)
  ['angry',      1083, 386, 213, 240], // expression 6 (row 2, col 3)
  ['dizzy',      655, 758, 272, 234],  // drop reaction panel — banner excluded
  ['main',       15, 27, 594, 578],    // hero character (incl. speech bubble + fx)
];

(async () => {
  for (const [name, left, top, width, height] of CROPS) {
    const raw = await sharp(SRC)
      .extract({ left, top, width, height })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const { data, info } = raw;
    const ch = info.channels;
    // black background -> transparent (soft threshold to keep soft edges)
    for (let i = 0; i < info.width * info.height; i++) {
      const r = data[i * ch], g = data[i * ch + 1], b = data[i * ch + 2];
      const max = Math.max(r, g, b);
      if (max < 34) {
        data[i * ch + 3] = 0;            // pure background: fully transparent
      } else if (max < 70) {
        // edge feather: scale alpha down between the two thresholds
        data[i * ch + 3] = Math.round((max - 34) / 36 * 255) * (data[i * ch + 3] / 255);
      }
    }
    await sharp(data, { raw: { width: info.width, height: info.height, channels: ch } })
      .png()
      .toFile(OUT + '/' + name + '.png');
    const st = fs.statSync(OUT + '/' + name + '.png');
    console.log(name.padEnd(10), info.width + 'x' + info.height, Math.round(st.size / 1024) + 'KB');
  }
  console.log('done.');
})();
