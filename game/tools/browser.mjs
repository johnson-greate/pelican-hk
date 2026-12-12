// 共用：開 headless Chrome，同埋將影樓頁打包做一個臨時 HTML。
import { chromium } from 'playwright-core';
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
export const root = new URL('../..', import.meta.url).pathname;
export const launch = () => chromium.launch({ channel: 'chrome', headless: true, args: process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
export async function studio(browser) {
  mkdirSync(root + '.scratch', { recursive: true });
  const r = await build({ entryPoints: [root + 'game/src/studio.js'], bundle: true, write: false, format: 'iife', target: 'es2021' });
  writeFileSync(root + '.scratch/studio.html', `<!DOCTYPE html><meta charset="utf-8"><canvas></canvas><script>${r.outputFiles[0].text.replace(/<\/(script)/gi, '<\\/$1')}</script>`);
  const page = await browser.newPage(); page.on('pageerror', (e) => console.error('PAGE ERROR', e.stack || e.message)); page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.error(m.text()));
  await page.goto(`file://${root}.scratch/studio.html`); await page.waitForFunction(() => window.STUDIO); return page;
}
export const save = (file, dataUrl) => writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
