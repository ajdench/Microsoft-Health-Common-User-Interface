// Exercise the built examples in the same opaque-origin sandbox as the wiki.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {join, resolve} from 'node:path';
import {chromium, webkit} from '@playwright/test';
import catalogue from './catalogue.json' with { type: 'json' };

const type = process.argv.includes('--webkit') ? webkit : chromium;
const narrow = process.argv.includes('--narrow');
const out = resolve(process.argv.slice(2).find(p => !p.startsWith('--')) ?? 'docs/assets/clinical-cui');
const assets = new Map(['gallery.html', 'gallery.js', 'gallery.css', 'index.html', 'demo.js', 'demo.css'].map(name => {
  const mime = {html: 'text/html', js: 'application/javascript', css: 'text/css'}[name.split('.')[1]];
  return ['/' + name, {mime, bytes: readFileSync(join(out, name))}];
}));
const server = createServer((req, res) => {
  const path = req.url.split('?')[0];
  if (path === '/') {
    res.writeHead(200, {'Content-Type':'text/html'});
    res.end('<!doctype html><title>Examples</title><link rel="icon" href="data:,">');
  } else if (assets.has(path)) {
    const {mime, bytes} = assets.get(path);
    res.writeHead(200, {'Content-Type':mime, 'Cache-Control':'max-age=60'});
    res.end(bytes);
  } else res.writeHead(404).end();
});

async function inspect(page, src, component) {
  await page.evaluate(({src, narrow}) => {
    const frame = document.createElement('iframe');
    frame.sandbox = 'allow-scripts';
    frame.width = narrow ? '320' : '900';
    frame.height = '600';
    frame.allow = "microphone 'none'; camera 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'";
    frame.src = src;
    document.body.replaceChildren(frame);
    window.onmessage = event => {
      if (event.source !== frame.contentWindow || event.origin !== 'null') return;
      const {type, component, height} = event.data;
      if (type === 'cui:ready') frame.dataset.ready = component;
      if (type === 'cui:resize' && height > 0) frame.dataset.resize = 'true';
      if (type === 'cui:exit') frame.dataset.exit = component;
    };
  }, {src, narrow});
  const frame = page.frameLocator('iframe');
  if (!component) {
    await frame.getByRole('radio').last().check({force: true});
    assert(await frame.getByRole('radio').last().isChecked());
    return;
  }
  const root = frame.locator('#root');
  await frame.locator('#root[data-ready], #root[data-error]').waitFor();
  if (component === '__proto__') {
    assert.equal(await root.getAttribute('data-error'), 'true');
    return;
  }
  assert.equal(await root.getAttribute('data-error'), null);
  assert.equal(await frame.locator('html').getAttribute('data-theme'), src.split('&theme=')[1]);
  await page.locator('iframe[data-ready="' + component + '"][data-resize]').waitFor();
  // Several examples initialise open menus or invalid inputs after mount.
  await page.waitForTimeout(140);
  const [shown, width, height] = await root.evaluate(el => [
    [...el.children].some(child => {
      const rect = child.getBoundingClientRect();
      return rect.width > 1 && rect.height > 1 && getComputedStyle(child).visibility !== 'hidden';
    }),
    document.documentElement.scrollWidth,
    el.getBoundingClientRect().height,
  ]);
  if (process.argv.includes('--sizes')) console.log([component, width, height].join('\t'));
  assert(shown, 'No visible example');
  assert.equal(await root.getAttribute('data-ready'), 'true');
  await interact(page, frame, component);
}

async function interact(page, frame, component) {
  if (component === 'ClinicalLocaleProvider') {
    await frame.locator('select').selectOption('NZ');
    await frame.getByText('en-NZ · Pacific/Auckland').waitFor();
    await frame.locator('select').press('Control+Escape');
    await page.locator('iframe[data-exit="ClinicalLocaleProvider"]').waitFor();
  } else if (component === 'Button') {
    await frame.getByRole('button', {name:'Authorise'}).click();
    await frame.getByText('No data was sent.', {exact:false}).waitFor();
  } else if (component === 'BreakGlassDialog') {
    await frame.getByRole('dialog').waitFor();
    await frame.getByRole('dialog').press('Escape');
    await frame.getByRole('button', {name:'Open example dialog'}).click();
    await frame.getByRole('dialog').waitFor();
  } else if (component === 'SearchHighlight') {
    await frame.getByLabel('Find text').fill('north');
    assert.equal(await frame.locator('mark').innerText(), 'North');
  } else if (component === 'DropRefusal') {
    const handle = frame.getByRole('button', {name: 'Move Phone call'});
    for (const key of ['Space', 'ArrowRight', 'ArrowRight', 'Space']) await handle.press(key);
    await frame.locator('.cui-drop-refusal').waitFor();
  } else if (component === 'DragAnnouncer') {
    const handle = frame.getByRole('button', {name:'Move Phone call'});
    await handle.press('Space');
    await handle.press('ArrowRight');
    assert.match(await frame.locator('#root [role="status"]').innerText(), /Afternoon/);
    await handle.press('Space');
    await frame.locator('[data-slot="1"] button').waitFor();
  } else if (component === 'DragPreview') {
    const handle = frame.getByRole('button', {name:'Move Phone call'});
    await handle.hover();
    const box = await handle.boundingBox();
    await page.mouse.down();
    await page.mouse.move(box.x + 35, box.y + 24, {steps:5});
    await frame.locator('.cui-drag-preview').waitFor();
    await page.mouse.up();
  } else if (component === 'SpeechEngine') {
    await frame.getByText(/Resp rate twenty two/).first().waitFor();
  } else if (component === 'ListSearch') {
    await frame.locator('.cui-list-search input').first().fill('north');
  } else if (component === 'FileInput') {
    await frame.locator('.cui-file-input__button').last().click();
    await frame.getByText('example-1.png', {exact:true}).waitFor();
  } else if (component === 'ToastProvider') {
    await frame.getByText('Show notification').click();
    await frame.getByText('Example notification').waitFor();
    await frame.getByText('Clear all').click();
    await frame.getByText('Example notification').waitFor({state:'hidden'});
  }
}

const failures = [];
const queue = [
  ['gallery.html?component=__proto__', '__proto__'],
  ...['patient', 'medicine', 'support'].map(example => ['index.html?example=' + example]),
  ...catalogue.map(({name}, i) => ['gallery.html?component=' + name + '&theme=' + (i % 2 ? 'dark' : 'light'), name]),
];
const browser = await type.launch();
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  async function worker() {
    const page = await browser.newPage();
    page.setDefaultTimeout(4000);
    let id;
    function error(reason) {
      failures.push(id + ' · ' + reason);
    }
    page.on('pageerror', e => error(e.message));
    page.on('console', msg => { if (msg.type() === 'error') error(msg.text()); });
    page.on('filechooser', () => error('Opened file chooser'));
    page.on('request', req => { if (!req.url().startsWith(base)) error('External request'); });
    await page.goto(base);
    while (queue.length) {
      const [src, name] = queue.shift();
      id = src;
      try {
        await inspect(page, src, name);
      } catch (e) {
        error(e.message);
      }
    }
    await page.close();
  }
  await Promise.all(Array.from({length: 4}, worker));
} finally {
  await browser.close();
  server.close();
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else console.log(type.name() + ' rendered all ' + catalogue.length + ' gallery entries and the three quick examples.');
