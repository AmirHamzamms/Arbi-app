// Generates the app icon and splash into the Android project (run after "npx cap add android").
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const RES = 'android/app/src/main/res', BG = '#0E6B52', BG2 = '#08402F';
const LETTER = 'M299.5 142.6Q302.7 146.4 304.9 151.7Q307.2 157.1 308.3 163.9Q310.7 177.2 307.9 190Q305.1 202.7 298.5 206.4Q279.8 217.1 256.5 223.4Q233.1 229.7 205.1 231.1Q149.1 234 129.9 210.1Q117.5 194.7 126.2 174.4Q128 170.2 131.2 165.6Q134.3 161.1 138.8 156.2Q140.2 154.5 141.8 155Q143 155.2 143.4 156.9Q143.9 158.3 142.7 159.5Q138.5 164.1 136 169.5Q133.6 174.6 134.8 179.1Q143 209.4 202.5 208.3Q232.4 207.8 256.8 202.1Q281.2 196.4 300.4 185.4Q299.7 176.3 289.2 163Q288.7 162.3 289.6 157.3Q289.9 156.9 289.9 156.6Q291 151 295 142.6Q296.4 139.4 299.5 142.6ZM217.9 261.5Q218.4 260.8 219.8 261Q229.2 264.3 236.4 270.9Q237.3 271.8 236.6 272.7L225.7 290.5Q225 291.6 223.3 290.2Q222.4 289.5 218.4 287Q214.4 284.4 207 280Q205.8 279.3 206.5 278.6Z';
const art = (k) => `<g transform="translate(216 216) scale(${k}) translate(-216 -216)"><circle cx="216" cy="216" r="128" fill="none" stroke="#E8B84A" stroke-width="9"/><path d="${LETTER}" fill="#FFF6DD"/></g>`;
const grad = '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + BG + '"/><stop offset="1" stop-color="' + BG2 + '"/></linearGradient></defs>';
const svg = (inner) => Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 432 432" width="432" height="432">' + grad + inner + '</svg>');
const fg = svg(art(1));
const legacy = svg('<rect width="432" height="432" rx="96" fill="url(#g)"/>' + art(1.25));
const round = svg('<circle cx="216" cy="216" r="216" fill="url(#g)"/>' + art(1.2));
const D = { mdpi: [48, 108], hdpi: [72, 162], xhdpi: [96, 216], xxhdpi: [144, 324], xxxhdpi: [192, 432] };
(async () => {
  for (const [d, [l, f]] of Object.entries(D)) {
    const dir = path.join(RES, 'mipmap-' + d);
    fs.mkdirSync(dir, { recursive: true });
    await sharp(legacy).resize(l, l).png().toFile(path.join(dir, 'ic_launcher.png'));
    await sharp(round).resize(l, l).png().toFile(path.join(dir, 'ic_launcher_round.png'));
    await sharp(fg).resize(f, f).png().toFile(path.join(dir, 'ic_launcher_foreground.png'));
  }
  fs.mkdirSync(path.join(RES, 'values'), { recursive: true });
  fs.writeFileSync(path.join(RES, 'values', 'ic_launcher_background.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">' + BG + '</color>\n</resources>\n');
  const walk = (p) => fs.readdirSync(p, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(p, e.name)) : [path.join(p, e.name)]);
  for (const f of walk(RES).filter((x) => path.basename(x) === 'splash.png')) {
    const m = await sharp(f).metadata(), s = Math.round(Math.min(m.width, m.height) * 0.4);
    const logo = await sharp(fg).resize(s, s).png().toBuffer();
    await sharp({ create: { width: m.width, height: m.height, channels: 3, background: BG } }).composite([{ input: logo, gravity: 'centre' }]).png().toFile(f + '.tmp');
    fs.renameSync(f + '.tmp', f);
  }
  console.log('icons ready');
})();
