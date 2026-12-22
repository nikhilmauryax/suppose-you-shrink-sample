// Render chosen frames for review:  node stills.mjs 30 90 150   (writes stills/f0030.jpg ...)
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { selectComposition, renderStill, openBrowser } from '@remotion/renderer';

const serveUrl = await bundle({ entryPoint: path.resolve('src/index.js') });
const chromiumOptions = { gl: process.env.GL || 'angle' };
const browser = await openBrowser('chrome', { chromiumOptions });
const composition = await selectComposition({ serveUrl, id: 'ShrinkSample', puppeteerInstance: browser, chromiumOptions });
for (const frame of process.argv.slice(2).map(Number)) {
  const t = Date.now();
  await renderStill({
    serveUrl, composition, frame, puppeteerInstance: browser, chromiumOptions, imageFormat: 'jpeg', scale: Number(process.env.SCALE || 0.5),
    output: path.resolve(`stills/f${String(frame).padStart(4, '0')}.jpg`), timeoutInMilliseconds: 120000,
    onBrowserLog: (l) => l.type === 'error' && console.log(l.text),
  });
  console.log(frame, Date.now() - t, 'ms');
}
await browser.close({ silent: true });
