// Bundle reviewed sources as static assets. No upstream installers or build scripts run.
import { build } from 'esbuild';
import { buildGallery } from './build-gallery.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(here, '../..');
const output = resolve(process.argv[2] ?? join(root, 'docs/assets/clinical-cui'));
const raw = join(root, 'raw/sources/references/clinical-cui');
const source = join(raw, 'nhs-cui-react/src');
const modules = join(here, 'node_modules');
const text = file => readFileSync(file, 'utf8');
const manifest = JSON.parse(text(join(root, 'raw/metadata/clinical-cui-components.json')));
assert.equal(manifest.revision, 'e110b278cb7663bc6ffba12c279e2fa1049b84f2');

const inputs = new Set();
for (const record of manifest.files) {
  const path = resolve(root, record.local_path);
  assert(path.startsWith(source + sep) && realpathSync(path) === path, record.local_path);
  const bytes = readFileSync(path);
  assert.equal(bytes.length, record.bytes, record.local_path);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), record.sha256, record.local_path);
  inputs.add(path);
}

// These data tables are statically imported by the library even in GB-only applications.
const omitted = new Set([
  join(source, 'medications/utils/regions/mixedCaseLettering.ts'),
  join(source, 'medications/utils/regions/medicineTerms.ts'),
  join(source, 'patient/utils/regions/demographics.ts'),
]);
const banner = '/*! Health CUI examples adapted from Clinical CUI, © 2026 Gabe Rijpma. See NOTICES.txt. */';
const result = await build({
  absWorkingDir: root,
  entryPoints: [join(here, 'demo.tsx')],
  outdir: output,
  alias: { 'clinical-cui': source },
  nodePaths: [modules],
  plugins: [{
    name: 'gb-only',
    setup(builder) {
      builder.onResolve({ filter: /\/regions\/(mixedCaseLettering|medicineTerms|demographics)$/ }, args => {
        const file = resolve(args.resolveDir, args.path + '.ts');
        if (omitted.has(file)) return { path: join(here, 'gb-only.ts') };
      });
    },
  }],
  bundle: true, platform: 'browser', format: 'iife', target: 'es2022',
  define: { 'process.env.NODE_ENV': '"production"' },
  banner: { css: banner, js: banner },
  minify: true, legalComments: 'inline', metafile: true, write: false,
});

// Reject undeclared runtime inputs, including a restored optional regional module.
const used = new Set(Object.keys(result.metafile.inputs).map(p => resolve(root, p)));
assert.deepEqual(
  new Set([...used].filter(p => p.startsWith(source + sep))),
  new Set([...inputs].filter(p => !omitted.has(p))),
  'Unexpected Clinical CUI dependency set',
);
for (const path of used) assert(path.startsWith(here) || inputs.has(path), path);
for (const file of Object.values(result.metafile.outputs)) assert.equal(file.imports.length, 0);

const licences = [
  text(join(here, 'adaptation.txt')),
  text(join(raw, 'NOTICE.md')),
  text(join(raw, 'LICENSE')),
  'nhs-number-js\n' + text(join(here, 'nhs-number-js.LICENSE')),
];
for (const name of ['react', 'react-dom', 'scheduler']) {
  const pkg = join(modules, name);
  const { version } = JSON.parse(text(join(pkg, 'package.json')));
  licences.push(name + ' ' + version + '\n' + text(join(pkg, 'LICENSE')));
}
mkdirSync(output, { recursive: true });
for (const file of result.outputFiles) writeFileSync(join(output, basename(file.path)), file.contents);
copyFileSync(join(here, 'public/index.html'), join(output, 'index.html'));
writeFileSync(join(output, 'NOTICES.txt'), licences.join('\n\n'));
console.log('Verified ' + inputs.size + ' source files and built three Clinical CUI examples.');
await buildGallery({root, source, here, modules, output, banner});
