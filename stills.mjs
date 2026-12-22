// Render chosen frames for review:  node stills.mjs 30 90 150   (writes stills/f00030.jpg ...)
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { selectComposition, renderStill, openBrowser } from '@remotion/renderer';

const serveUrl = await bundle({ entryPoint: path.resolve('src/index.js') });
const chromiumOptions = { gl: process.env.GL || 'angle' };
const browser = await openBrowser('chrome', { chromiumOptions });
const composition = await selectComposition({ serveUrl, id: 'ShrinkFilm', puppeteerInstance: browser, chromiumOptions });
for (const frame of process.argv.slice(2).map(Number)) {
  try {
    await renderStill({
      serveUrl, composition, frame, puppeteerInstance: browser, chromiumOptions, imageFormat: 'jpeg', scale: Number(process.env.SCALE || 0.25),
      output: path.resolve(`stills/f${String(frame).padStart(5, '0')}.jpg`), timeoutInMilliseconds: 120000,
      onBrowserLog: (l) => l.type === 'error' && console.log(l.text),
    });
  } catch (e) {
    console.log('FAIL', frame, (frame / 30).toFixed(2), String(e.message).split('\n').slice(0, 4).join(' | '));
  }
}
await browser.close({ silent: true });
