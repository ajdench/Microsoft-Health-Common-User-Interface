#!/usr/bin/env node
// Always test the real build. The synthetic header and storage fixtures are separate.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs';
import {chromium, webkit} from '@playwright/test';
import {parse} from 'yaml';
import {deriveAppearance} from './wiki-appearance.mjs';
import {inspectHeaderControls, inspectPressedActions, checkBrandTones, assertFocus, tabTo, contrastRatio} from './header-browser-contract.mjs';

const read = file => fs.readFileSync(file, 'utf8');
const out = 'output/verification/cui-appearance';
fs.mkdirSync(out, {recursive: true});
const appearance = deriveAppearance(JSON.parse(read('config/wiki-appearance.json')));
assert.deepEqual(appearance.config, {schemaVersion: '1.0', accent: '#07569b', width: 'wide', appearance: 'light'});
assert.deepEqual(JSON.parse(read('site/assets/appearance/tokens.json')), appearance);
const contract = parse(read('DESIGN.md').split('---')[1]);
for (const role of ['primary','accent','accentVisited','accentDarker','background','surface','text',
                    'selectedBackground','headerSurface','headerText','headerControlSurface','headerHover','headerPressed']) {
  assert.equal(contract.colors[role], appearance.light[role], role);
  assert.equal(contract.colors['dark' + role[0].toUpperCase() + role.slice(1)], appearance.dark[role], role);
}
for (const file of ['wiki.js','mermaid-adapter.js','theme.css','content.css','layout-width.css','layout-width.js','health-cui.css']) {
  assert.equal(read('site/assets/' + file), read('zensical/assets/' + file), 'Stale build of ' + file);
}

const diagram = read('wiki/index.md').match(/^```mermaid\n([\s\S]*?)^```/m)?.[1];
assert.ok(diagram, 'Missing evidence flow diagram');
assert.match(diagram, /^flowchart (?:TD|TB)$/m);
assert.doesNotMatch(diagram, /\b(?:class|classDef|style|linkStyle|curve)\b/);
const nodes = [...diagram.matchAll(/\b([A-Z])\[([^\]]+)\]/g)];
const edges = [...diagram.matchAll(/\b([A-Z])(?:\[[^\]]+\])?\s*-->\s*([A-Z])/g)].map(m => m[1] + m[2]);
assert.deepEqual(edges.sort(), ['AB','BC','BD','BE'], 'All three views derive directly from one Markdown corpus');
assert.equal(nodes.length, 5);
const labels = Object.fromEntries(nodes.map(m => [m[1], m[2]]));
assert.match(labels.B, /Markdown/);
for (const key of ['C','D','E']) assert.match(labels[key], {C:/Human/, D:/Agent/, E:/Graph/}[key]);

// Native diagrams use a closed shadow root. Check the rendered pane and re-render
// the identical canonical source with the same browser runtime for SVG geometry.
async function inspectDiagram(page) {
  await page.waitForFunction(() => document.querySelector('.md-typeset > .mermaid')?.dataset.initialScrollPosition === 'set');
  const visual = await page.evaluate(async source => {
    const pane = document.querySelector('.md-typeset > .mermaid');
    const host = document.createElement('div');
    host.style.cssText = 'position:absolute;left:-10000px;top:0;width:1200px;opacity:0;pointer-events:none';
    document.body.append(host);
    try {
      await document.fonts.ready;
      host.innerHTML = (await window.mermaid.render('cui-evidence', source)).svg;
      const svg = host.querySelector('svg');
      const boxes = [...svg.querySelectorAll('g.node')].map(n => ({name: n.textContent.trim(), box: n.getBoundingClientRect().toJSON()}));
      const paths = [...svg.querySelectorAll('.flowchart-link')];
      const texts = [...svg.querySelectorAll('text')].map(n => n.getBoundingClientRect());
      const overlaps = boxes.some(({box: a}, i) => boxes.slice(i+1).some(({box: b}) =>
        Math.min(a.right,b.right) - Math.max(a.left,b.left) > 1 && Math.min(a.bottom,b.bottom) - Math.max(a.top,b.top) > 1));
      let crossings = 0;
      for (const path of paths) {
        const length = path.getTotalLength(), matrix = path.getScreenCTM();
        for (let d = 1; d < length; d += 1.5) {
          const {x,y} = path.getPointAtLength(d).matrixTransform(matrix);
          if (texts.some(t => x > t.left + 1 && x < t.right - 1 && y > t.top + 1 && y < t.bottom - 1)) crossings++;
        }
      }
      return {title: svg.querySelector('title')?.textContent, description: svg.querySelector('desc')?.textContent,
        nodes: boxes, edges: paths.length, overlaps, crossings, align: getComputedStyle(pane).justifyItems,
        overflow: pane.scrollWidth - pane.clientWidth, offset: pane.scrollLeft, height: pane.clientHeight,
        pageOverflow: document.documentElement.scrollWidth - innerWidth};
    } finally { host.remove(); }
  }, diagram);
  assert.equal(visual.title?.trim(), diagram.match(/accTitle:\s*(.+)/)[1].trim());
  assert.equal(visual.description?.trim(), diagram.match(/accDescr:\s*(.+)/)[1].trim());
  assert.deepEqual(visual.nodes.map(n => n.name).sort(), Object.values(labels).sort());
  const rank = [labels.C, labels.D, labels.E].map(name => visual.nodes.find(n => n.name === name).box.top);
  assert.ok(Math.max(...rank) - Math.min(...rank) <= 2, 'Keep all three views on one visual rank');
  assert.ok(visual.edges === 4 && !visual.crossings && !visual.overlaps, 'Intersecting evidence flow labels');
  assert.equal(visual.align, 'safe center');
  assert.ok(visual.height > 150 && visual.pageOverflow <= 1, JSON.stringify(visual));
  assert.ok(visual.overflow <= (page.viewportSize().width === 390 ? 61 : 1), 'Diagram overflow ' + visual.overflow);
  assert.ok(Math.abs(visual.offset - visual.overflow / 2) <= 1, 'Centre the scrolling pane');
  return visual;
}

async function ready(page, scheme, width) {
  await page.waitForFunction(({scheme,width}) =>
    document.body.dataset.mdColorScheme === scheme && document.documentElement.dataset.layoutWidth === width &&
    document.querySelector('form[data-md-component="palette"] input:checked')?.dataset.mdColorScheme === scheme,
    {scheme,width});
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
}

async function rails(page) {
  const measurements = await page.evaluate(() => {
    const box = selector => document.querySelector(selector).getBoundingClientRect();
    const topic = [...document.querySelectorAll('.md-header__title .md-header__topic')].find(n => parseFloat(getComputedStyle(n).opacity) > .5);
    return {left: topic.getBoundingClientRect().left - box('.md-content__inner h1').left,
            right: box('.layout-width-toggle').right - box('.md-content__inner').right};
  });
  assert.ok(Math.abs(measurements.left) <= 1 && Math.abs(measurements.right) <= 1, JSON.stringify(measurements));
  return measurements;
}

// The generic fixtures exercise many palettes and reflow settings. Keep a
// measurement of every state on the actual desktop and phone controls as well.
async function headerEvidence(page, scheme, label) {
  const {snapshot, contrast, hovered} = await inspectHeaderControls(page, {scheme, label});
  const tones = await checkBrandTones(page, snapshot, appearance.config.accent, label);
  const pressed = await inspectPressedActions(page, {scheme, label});
  const actions = snapshot.controls.map(({name, borders}, i) => ({
    name, borderWidths:borders.map(b => b.width), hover:hovered[i].at(-1), pressed:pressed[i]
  }));
  const mobile = page.viewportSize().width < 960;
  const focus = {};
  for (const selector of [
    'form[data-md-component="palette"] input:checked',
    mobile ? '.md-header label[for="__drawer"]' : '.layout-width-toggle',
    mobile ? '.md-header label[for="__search"]' : '.md-search__button',
  ]) {
    await tabTo(page, selector);
    focus[selector] = await assertFocus(page, selector);
  }
  return {tones, contrast, actions, focus};
}

async function checkReader(browser, origin, name) {
  const page = await browser.newPage({viewport: {width:1440,height:900}, colorScheme:'dark'});
  page.setDefaultTimeout(45000);
  const failures = [], cases = [], requests = new Set();
  page.on('pageerror', e => failures.push({message:e.message, stack:e.stack, route:page.url()}));
  page.on('response', r => {if (r.status() >= 400) failures.push(r.url())});
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.protocol.startsWith('http') && url.origin !== new URL(origin).origin) {
      failures.push(url.href);
      return route.abort();
    }
    requests.add(url.pathname);
    return route.continue();
  });
  try {
    for (const scheme of ['default','slate']) {
      console.log(name, scheme, 'checking width, native palette and header geometry');
      await page.setViewportSize({width:1440,height:900});
      await page.goto(origin, {waitUntil:'networkidle'});
      await ready(page,'default','wide');
      const palette = 'form[data-md-component="palette"] input:checked';
      await tabTo(page, palette);
      await assertFocus(page,palette);
      if (scheme === 'slate') await page.keyboard.press('ArrowRight');
      await ready(page,scheme,'wide');
      for (const width of ['wide','standard']) {
        if (width === 'standard') await page.locator('.layout-width-toggle').click();
        await ready(page,scheme,width);
        const label = [name,scheme,width].join('/');
        const controls = await headerEvidence(page, scheme, label);
        const top = await rails(page);
        await page.evaluate(() => window.scrollTo({top: 1000, behavior: 'instant'}));
        await page.waitForFunction(() => getComputedStyle(document.querySelector('.md-header__topic[data-md-component="header-topic"]')).opacity === '1');
        const scrolled = await rails(page);
        cases.push({label, top, scrolled, ...controls});
        await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}));
      }
      await page.locator('.layout-width-toggle').click();
      for (const viewport of [1440,768,390]) {
        console.log(name, scheme, viewport, 'checking local diagram');
        await page.setViewportSize({width:viewport, height:900});
        await page.goto(origin + 'wiki/', {waitUntil:'networkidle'});
        await ready(page,scheme,'wide');
        assert.equal(await page.locator('.layout-width-toggle').isVisible(), viewport >= 960);
        const label = [name,scheme,viewport].join('/');
        const controls = viewport===390 ? await headerEvidence(page, scheme, label) :
          {contrast:(await inspectHeaderControls(page,{scheme,label,hover:false})).contrast};
        const flow = await inspectDiagram(page);
        const reference = await page.locator('.md-typeset .source-citations a').first().evaluate(a => ({
          colour: getComputedStyle(a).color, background:getComputedStyle(document.body).backgroundColor
        }));
        assert.ok(contrastRatio(reference.colour,reference.background) >= 4.5, label + ' reference contrast');
        cases.push({label, flow, reference, ...controls});
      }
      console.log(name, scheme, 'checking mobile evidence rows');
      await page.goto(origin+'wiki/evidence-matrix/',{waitUntil:'networkidle'});
      await ready(page,scheme,'wide');
      await page.reload({waitUntil:'networkidle'});
      await ready(page,scheme,'wide');
      const mobile = await page.locator('table.cui-records tbody td').evaluateAll(cells =>
        cells.length > 0 && cells.every(cell => cell.dataset.label && getComputedStyle(cell).display==='block'
          && cell.getBoundingClientRect().right <= innerWidth + 1));
      assert.ok(mobile, 'Every evidence field fits its labelled row');
    }
    assert.ok(requests.has('/assets/vendor/mermaid.min.js'), 'Missing local diagram runtime');
    assert.deepEqual(failures, [], name + ' external or failed resources');
    return {browser:browser.version(),cases};
  } catch (error) {
    await page.screenshot({path:out+'/'+name+'-failure.png'}).catch(()=>{});
    throw error;
  } finally {await page.close();}
}

const report = {ok:false,engines:{}};
const server = spawn(process.execPath,['scripts/serve-built-site.mjs'],{
  env:{...process.env,HOST:'127.0.0.1',PORT:'0',SITE_DIR:'site'},stdio:['ignore','pipe','inherit']
});
try {
  const [line] = await once(server.stdout,'data',{signal:AbortSignal.timeout(45000)});
  const {url} = JSON.parse(line);
  for (const engine of [chromium,webkit]) {
    const browser = await engine.launch();
    try {
      report.engines[engine.name()] = await checkReader(browser,url,engine.name());
      console.log(engine.name(), 'passed Health CUI appearance, header, local Mermaid and evidence journeys.');
    } finally { await browser.close(); }
  }
  report.ok = true;
} finally {
  server.kill('SIGTERM');
  fs.writeFileSync(out+'/contract.json', JSON.stringify(report,null,2)+'\n');
}
