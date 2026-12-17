// The synthetic tests build their own Zensical sites. Never reuse a result for
// the actual wiki. A clean checkout always runs both suites from source.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';

const digest = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const suites = {appearance: 'check-wiki-appearance-browser', header: 'check-header-browser'};
const output = 'output/verification';
const lock = '.cache/visual-fixtures.pid';
const cache = '.cache/visual-fixtures.json';

export function fingerprint() {
  const inputs = [
    'uv.lock', 'package-lock.json', '.python-version', '.node-version',
    'node_modules/playwright-core/browsers.json',
    'overrides/partials/nav-item.html',
    ...['theme.css', 'content.css', 'layout-width.css', 'layout-width.js', 'wiki.js']
      .map(name => 'zensical/assets/' + name),
    ...[...Object.values(suites), 'check-visual-fixtures', 'check-zensical-runtime', 'check-reference-toolchain',
      'header-browser-contract', 'header-browser-fixture', 'serve-built-site', 'prepare-wiki-appearance',
      'wiki-appearance'].map(name => 'scripts/' + name + '.mjs'),
  ];
  return {platform: process.platform, arch: process.arch, node: process.versions.node,
    files: Object.fromEntries(inputs.map(file => [file, digest(file)]))};
}

export function reports() {
  const hashes = {};
  for (const kind of Object.keys(suites)) {
    const file = output + '/' + kind + '/contract.json';
    const data = JSON.parse(fs.readFileSync(file));
    assert.equal(data.ok, true, file + ' is incomplete');
    assert.equal(data.cases.length, kind === 'header' ? 96 : 23);
    if (kind === 'header') {
      for (const engine of ['chromium', 'webkit']) {
        assert.equal(data.engines[engine].status, 'passed');
        assert.equal(data.engines[engine].cases, 48);
      }
      assert.equal(data.negativeCases.length, 44);
      assert.equal(data.paletteDefects.length, 2);
      assert.equal(data.paletteCases.length, 64);
      assert.equal(data.edgePaletteCases.length, 24);
      assert.equal(data.navigation.length, 12);
    }
    hashes[file] = digest(file);
  }
  return hashes;
}

async function waitForRunner() {
  while (fs.existsSync(lock)) {
    const pid = Number(fs.readFileSync(lock, 'utf8'));
    assert.ok(Number.isSafeInteger(pid) && pid > 0, 'Invalid visual fixture lock');
    try { process.kill(pid, 0); }
    catch (error) {
      if (error.code !== 'ESRCH') throw error;
      fs.rmSync(lock, {force: true});
      return;
    }
    await delay(1500);
  }
}

async function main() {
  execFileSync(process.execPath, ['scripts/check-reference-toolchain.mjs'], {stdio: 'inherit'});
  fs.mkdirSync('.cache', {recursive: true});
  await waitForRunner();
  const inputs = fingerprint();
  if (!process.argv.includes('--fresh') && fs.existsSync(cache)) {
    try {
      const receipt = JSON.parse(fs.readFileSync(cache));
      assert.deepEqual(receipt.inputs, inputs);
      assert.deepEqual(receipt.reports, reports());
      console.log('Verified unchanged synthetic fixture inputs and reports from ' + receipt.completed);
      return;
    } catch { console.log('Visual fixture inputs or reports changed. Rebuilding fixtures.'); }
  }
  fs.writeFileSync(lock, String(process.pid), {flag: 'wx'});
  try {
    for (const name of Object.values(suites)) {
      execFileSync(process.execPath, ['scripts/' + name + '.mjs'], {stdio: 'inherit'});
    }
    assert.deepEqual(fingerprint(), inputs, 'Fixture inputs changed during verification');
    fs.writeFileSync(cache, JSON.stringify({completed: new Date().toISOString(), inputs, reports: reports()}, null, 2));
  } finally {
    fs.rmSync(lock);
  }
}

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) await main();
