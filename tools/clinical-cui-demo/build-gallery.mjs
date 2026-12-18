// The pinned examples contain React element factories. Extract those factories
// at build time. No upstream HTML, installer, build script or global is served.
import { build } from 'esbuild';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFileSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, join, resolve, sep } from 'node:path';

const text = file => readFileSync(file, 'utf8');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const catalogue = JSON.parse(text(join(import.meta.dirname, 'catalogue.json')));

function verifyInputs(root, source) {
  const manifest = JSON.parse(text(join(root, 'raw/metadata/clinical-cui-gallery.json')));
  assert.equal(manifest.revision, 'e110b278cb7663bc6ffba12c279e2fa1049b84f2');
  const tsv = text(join(root, 'raw/manifests/clinical-cui-gallery.tsv'));
  // The reviewed set includes the raw preview definitions as well as all dependencies.
  assert.equal(hash(tsv), 'ded0eefb4622501f1bcbf14aa238ecaffc3d4ee8e782411c43cf0dcb42acb92c');
  assert.equal(hash(tsv), manifest.manifest_sha256);
  const inputs = new Set();
  for (const row of tsv.trimEnd().split('\n').slice(1)) {
    const [path, size, sha] = row.split('\t');
    const file = resolve(source, path);
    assert(file.startsWith(source + sep) && realpathSync(file) === file, path);
    const bytes = readFileSync(file);
    assert.equal(bytes.length, Number(size), path);
    assert.equal(hash(bytes), sha, path);
    inputs.add(file);
  }
  assert.equal(inputs.size, manifest.file_count);
  return inputs;
}

// Count the named React exports in this revision's public category barrels.
// The other exports are types, constants and non-component TypeScript helpers.
function exportsAt(source) {
  const exports = [];
  const categories = text(join(source, 'index.ts')).matchAll(/export \* from '\.\/([\w-]+)';/g);
  for (const [, area] of categories) {
    const barrel = text(join(source, area, 'index.ts'));
    for (const [, names, path] of barrel.matchAll(/export\s*\{([^}]+)\}\s*from\s*'\.\/([^']+)'/g)) {
      for (const name of names.split(',').map(n => n.trim())) {
        if (!/^[A-Z][a-zA-Z0-9]*[a-z][a-zA-Z0-9]*$/.test(name)) continue;
        if (name === 'WebSpeechEngine' || name === 'ScriptedSpeechEngine') continue;
        const module = area + '/' + path + '.tsx';
        assert.match(text(join(source, module)), new RegExp('export\\s+(?:function|const)\\s+' + name + '\\b'));
        exports.push(name + ':' + module);
      }
    }
  }
  return exports.sort();
}

function previewModule(source, inputs) {
  const components = catalogue.filter(c => c.kind === 'component');
  assert.deepEqual(components.map(c => c.name + ':' + c.source).sort(), exportsAt(source));
  assert.equal(components.length, 264);
  assert.equal(new Set(catalogue.map(c => c.name)).size, 266);
  const previews = [...inputs].filter(p => p.endsWith('/preview.html'));
  assert.equal(previews.length, 254);
  const factories = [];
  for (const file of previews) {
    const folder = file.slice(source.length + 1, -'/preview.html'.length);
    const name = basename(folder);
    assert(catalogue.some(c => c.folder === folder && c.name === name), folder);
    const match = text(file).match(/^<!-- @dsCard [^\n]* -->\s*<div id="root" class="cui-root"(?: style="position: relative; min-height: 700px;")?><\/div>\s*<script>\s*([\s\S]+?)\s*<\/script>\s*$/);
    assert(match, file);
    const mount = "ReactDOM.createRoot(document.getElementById('root')).render(";
    assert.equal(match[1].split(mount).length, 2, file);
    const code = match[1]
      .replace(mount, 'render(')
      .replaceAll('window.ClinicalCUI', 'Library')
      // The visual examples use focus/blur to show field validation.
      // Send those events without moving focus out of the wiki search box.
      .replaceAll('.focus()', ".dispatchEvent(new FocusEvent('focusin', { bubbles: true }))")
      .replaceAll('.blur()', ".dispatchEvent(new FocusEvent('focusout', { bubbles: true }))")
      // The upstream visual tests deliberately leave these commands unbound.
      // Acknowledge the action locally, with no service, data or side effects.
      .replace(/\b(on[A-Z]\w*): (?:\(\) => \{\}|function ?\(\) ?\{\}|noop\b)/g,
        (_, key) => key + ': () => acknowledge(' + JSON.stringify(key.slice(2).replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()) + ')')
      .replace(/(?:HQSC )?(?:mixed-case lettering|Tall Man (?:lettering|list))/gi, 'regional lettering omitted');
    assert.doesNotMatch(code, /\b(?:window|globalThis|parent\.|fetch|top\.|eval|WebSpeechEngine|XMLHttpRequest|WebSocket|innerHTML|import\s*\()\b|<\/script/i, file);
    factories.push(JSON.stringify(name) + ': (render, acknowledge) => {\n' + code + '\n}');
  }
  return [
    "import React from 'react';",
    "import * as Library from 'clinical-cui/index';",
    'export default {', factories.join(',\n'), '};'
  ].join('\n');
}

export async function buildGallery({root, source, here, modules, output, banner}) {
  const inputs = verifyInputs(root, source);
  const factories = previewModule(source, inputs);
  const result = await build({
    absWorkingDir: root,
    entryPoints: [join(here, 'gallery.tsx')],
    outdir: output,
    alias: { 'clinical-cui': source },
    nodePaths: [modules],
    plugins: [{
      name: 'reviewed-clinical-cui',
      setup(builder) {
        builder.onResolve({filter: /^cui:previews$/}, () => ({ path: 'previews', namespace: 'gallery' }));
        builder.onLoad({filter: /.*/, namespace: 'gallery'}, () => ({contents: factories, resolveDir: here}));
        builder.onResolve({filter: /\/regions\/mixedCaseLettering$/}, () => ({path: join(here, 'no-lettering.ts')}));
        // A sandbox may not take focus from its parent on mount. Gate
        // programmatic focus calls until the reader has entered the frame.
        // Preserve the original receiver, optional chains and focus options.
        builder.onLoad({filter: /\.tsx?$/}, ({path}) => {
          if (!inputs.has(path)) return;
          const code = text(path);
          if (!code.includes('.focus(')) return;
          const contents = code.replace(/(\??)\.focus\(/g, (_, optional) =>
            (optional ? '?.' : '') + '[document.hasFocus() ? "focus" : Symbol()]?.(');
          return { contents, loader: path.endsWith('.tsx') ? 'tsx' : 'ts' };
        });
        // The browser speech adapter must never reach a gallery frame. Only
        // ScriptedSpeechEngine supplies text, including simulated failures.
        builder.onLoad({filter: /\/voice\/index\.ts$/}, ({path}) => ({
          contents: text(path).replace(/^  (?:WebSpeechEngine|getWebSpeechRecognition|isWebSpeechAvailable),$/gm, ''),
          loader: 'ts',
        }));
      },
    }],
    bundle: true, platform: 'browser', format: 'iife', target: 'es2022',
    define: {'process.env.NODE_ENV': '"production"'},
    banner: { css: banner, js: banner },
    minify: true, legalComments: 'inline', metafile: true, write: false,
  });
  for (const file of Object.keys(result.metafile.inputs)) {
    if (file === 'gallery:previews') continue;
    const path = resolve(root, file);
    assert(path.startsWith(here) || inputs.has(path), file);
  }
  for (const file of Object.values(result.metafile.outputs)) assert.equal(file.imports.length, 0);
  for (const file of result.outputFiles) {
    assert.doesNotMatch(file.text, /getUserMedia|SpeechRecognition|WebSpeechEngine|XMLHttpRequest|new WebSocket|\bfetch\(/i);
    writeFileSync(join(output, basename(file.path)), file.contents);
  }
  copyFileSync(join(here, 'public/gallery.html'), join(output, 'gallery.html'));
  console.log('Verified the public React catalogue and bundled ' + catalogue.length + ' entries.');
}
