// Nimmt szene.html Bild für Bild auf und baut daraus das Video für die Bestellseite.
// Aufruf (im Repo-Wurzelordner): node tools/ablauf-video/render.js
// Braucht Playwright (Chromium) und ffmpeg.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');

const FPS = 30, SCALE = 2;
const root = path.resolve(__dirname, '../..');
const out = path.join(root, 'assets/bestellung');
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'ablauf-'));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 600, height: 450 }, deviceScaleFactor: SCALE });
  await p.goto('file://' + path.join(__dirname, 'szene.html') + '?capture');
  await p.evaluate(() => document.fonts.ready);
  const D = await p.evaluate(() => window.DURATION);
  const n = Math.round(D * FPS);
  for (let i = 0; i < n; i++) {
    await p.evaluate(t => window.render(t), i / FPS);
    await p.screenshot({ path: path.join(tmp, `f${String(i).padStart(4, '0')}.png`) });
  }
  await p.evaluate(() => window.render(1.85));
  await p.screenshot({ path: path.join(tmp, 'poster.png') });
  await b.close();

  const ff = (...a) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' });
  const src = ['-framerate', String(FPS), '-i', path.join(tmp, 'f%04d.png')];
  ff(...src, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'slow', '-movflags', '+faststart', '-an', path.join(out, 'ablauf.mp4'));
  ff('-i', path.join(tmp, 'poster.png'), '-q:v', '3', path.join(out, 'ablauf-poster.jpg'));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('fertig:', n, 'Bilder');
})();
