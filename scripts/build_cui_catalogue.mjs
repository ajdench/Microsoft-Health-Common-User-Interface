// Publish reviewed examples and evidence without mirroring the upstream source tree.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const json = path => JSON.parse(read(path));
const provenance = json('raw/metadata/clinical-cui-gallery.json');
const src = provenance.local_path;
const inventoryPath = 'derived/inventories/clinical-cui-gallery.md';
const pagePath = 'wiki/controls/clinical-cui-gallery.md';
const domains = {
  patient: 'Patient identification', datetime: 'Dates, times and terminology',
  medications: 'Medications', administration: 'Administration and alerts',
  lists: 'Lists and observations', noting: 'Clinical noting', 'mental-health': 'Mental health',
  mobile: 'Mobile', touch: 'Touch', voice: 'Voice', search: 'Search',
  forms: 'Forms', data: 'Data display', interaction: 'Drag and drop', shell: 'Application layout', core: 'Core',
};
const extra = {
  ...json('tools/cui-guidance/descriptions.json'),
  DictationReview: 'Shows sample dictated observations and flags missing or ambiguous values for review.',
  DictatedNoteReview: 'Highlights terms and suggested codes in a sample dictated note for review before signing.',
  ClinicalTermList: 'Shows terms in full by default and supports truncation where space is limited.',
  ClinicalLocaleProvider: 'Supplies a region and locale to the controls inside it.',
  VisuallyHidden: 'Keeps text in the accessibility tree while hiding it visually.',
  DragAndDrop: 'Combines the drag controls in one worked example.',
  DragAnnouncer: 'Announces changes in a drag operation to screen readers.',
  DragHandle: 'Gives a draggable item a keyboard and pointer target.',
  DragPreview: 'Shows a preview of the item being moved.',
  DropRefusal: 'Explains why an item cannot be dropped at a location.',
  FormGridSpan: 'Sets the column span of a field in a form grid.',
  OutOfRangeMarker: 'Marks an out-of-range result beside a calculated value.',
  RequiredKey: 'Explains the symbol for a required field.',
  SearchHighlight: 'Highlights the part of a result that matches the search.',
  SearchMatchNote: 'Explains which field matched the search.',
  ToastProvider: 'Manages transient messages for the controls inside it.',
  SpeechEngine: 'Simulates a speech adapter using scripted text. It uses no microphone.',
};
const initials = { Nhs: 'NHS', Adr: 'ADR', Chi: 'CHI', Dva: 'DVA', Ihi: 'IHI', Hpi: 'HPI', Nhi: 'NHI', Mh: 'Mental health', Maori: 'Māori' };
const titles = {
  SexGenderInput: 'Sex and gender input', MyHealthRecordStatus: 'My Health Record status',
  DateTimeDisplay: 'Date and time display', TouchDateTimePicker: 'Touch date and time picker',
  OutOfRangeMarker: 'Out-of-range marker', DragAndDrop: 'Drag and drop',
};
function label(name) {
  if (titles[name]) return titles[name];
  const words = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(' ');
  return words.map((w, i) => initials[w] || (i ? w.toLowerCase() : w)).join(' ');
}

function description(item) {
  if (extra[item.name]) return extra[item.name];
  const body = read(join(src, item.folder, 'README.md')).split(/^## /m)[0].replace(/^# .+\n/, '')
    .replace(/!\[.*?\]\(.*?\)/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`]/g, '')
    .trim().replace(/\s+/g, ' ');
  assert(body.length > 0, item.name);
  const sentences = body.split(/(?<=[.!?])\s+(?=[A-Z])/);
  return sentences.slice(0, sentences[0] === 'Experimental.' ? 2 : 1).join(' ');
}

function guideLink(guide) {
  if (!guide.path) return null;
  let [path, anchor] = guide.path.split('#');
  assert.match(path, /^(?:derived|wiki)\/[a-z0-9_/-]+\.md$/i);
  assert(existsSync(join(root, path)), path);
  if (guide.page && path.startsWith('derived/normalized-markdown/design-guidance/')) {
    anchor = 'pdf-page-' + guide.page;
  }
  return path.replace(/\.md$/, '/') + (anchor ? '#' + anchor : '');
}

// The original layout extracts retain form feeds. Pair every visible normalised
// line to its source page. Abort if the two editions ever diverge.
function markPages(path, docs, wanted) {
  const md = read(path).split('## Extracted Text\n')[1];
  assert(md, path);
  const source = read(path.replace('normalized-markdown', 'extracted-text').replace('.md', '.txt'));
  const pages = source.split('\f');
  const visible = [];
  for (const [index, page] of pages.entries()) {
    for (const line of page.split('\n')) {
      const text = line.trim();
      if (text && !/^(Microsoft|Page [ivx.]+)$/.test(text)) visible.push({ text, page: index + 1 });
    }
  }
  const canonical = md.split('\n').map(line => line.trim()).filter(Boolean);
  assert.deepEqual(visible.map(row => row.text), canonical, 'Recheck edition boundaries in ' + path);
  const file = join(docs, path);
  const [intro, content] = read(file).split('## Extracted Text\n');
  assert(content && !content.includes('class="cui-pdf-page"'), 'Sync the article first: ' + path);
  let line = 0;
  const remaining = new Set(wanted);
  const result = content.split('\n').map(text => {
    if (!text.trim()) return text;
    const record = visible[line++];
    assert(record && record.text === text.trim(), path + ' changed at line ' + line);
    if (!remaining.delete(record.page)) return text;
    return '\n<p class="cui-pdf-page" id="pdf-page-' + record.page + '">PDF page ' + record.page + '</p>\n\n' + text;
  });
  assert.equal(line, visible.length, path);
  assert.equal(remaining.size, 0, 'Cannot find physical page in ' + path + ': ' + [...remaining]);
  writeFileSync(file, intro + '## Extracted Text\n' + result.join('\n'));
}

export function getCatalogue() {
  const components = json('tools/clinical-cui-demo/catalogue.json');
  const guidance = json('tools/cui-guidance/guidance.json');
  const images = json('tools/cui-illustrations/by-component.json');
  const metadata = ['cui-component-images','cui-gallery-images'].map(name => json('raw/metadata/' + name + '.json'));
  const records = new Map(metadata.flatMap(doc => doc.files.map(item => [item.local_path, item])));
  const names = new Set(components.map(c => c.name));
  assert.equal(names.size, components.length);
  assert.deepEqual(new Set(Object.keys(guidance)), names, 'Incorrect set of guidance entries');
  for (const key of Object.keys(extra)) assert(names.has(key), 'Unknown description ' + key);
  for (const key of Object.keys(images)) assert(names.has(key), 'Unknown image mapping ' + key);
  return components.map(item => {
    const area = item.folder.split('/')[0];
    const guide = guidance[item.name];
    assert(domains[area] && guide.note && ['direct', 'related', 'extension'].includes(guide.status), item.name);
    assert(existsSync(join(root, src, item.source)), item.source);
    const readme = item.folder + '/README.md';
    const figures = (images[item.name] || []).map(image => {
      const entry = records.get(image.local_path);
      assert(entry && image.alt && ['direct','related'].includes(image.match), image.local_path);
      assert.match(image.local_path, /^raw\/sources\/references\/cui-(?:component|gallery)-images\/[\w.-]+\.png$/);
      assert(image.original_url?.startsWith('https://github.com/pacharanero/nhs-cui/'), image.original_url);
      return { ...image, sha256:entry.sha256 };
    });
    return { ...item, area, category:domains[area], title:label(item.name), summary:description(item),
      source:provenance.file_url_prefix + item.source,
      documentation:existsSync(join(root, src, readme)) ? provenance.file_url_prefix + readme : null,
      guide: { ...guide, link:guideLink(guide) }, figures };
  });
}

function inventory(rows) {
  const clean = str => str.replaceAll('|', '·').replaceAll('[', '(').replaceAll(']', ')').replaceAll('`', '');
  const links = {direct:'Direct', related:'Related topic', extension:'No original match found'};
  const lines = ['# Clinical CUI component index', '',
    'Generated from the [pinned source inventory](../../raw/metadata/clinical-cui-gallery.json), the [illustration records](../../raw/metadata/cui-gallery-images.json) and the reviewed [gallery mappings](../../' + pagePath + '#how-to-read-the-comparisons).',
    '', 'Choose a name to open its live example. The source link opens the pinned implementation. Physical page numbers include the cover. A related topic provides context only. The NHS image links show the nearest verified comparison. The descriptions summarise the source project and local examples. Use fictional data only. Speech, access controls and clinical workflows are simulated. Clinical safety and conformance have not been assessed.', ''];
  for (const [area, title] of Object.entries(domains)) {
    const group = rows.filter(c => c.area === area);
    lines.push('## ' + title, '', '| Component or example | Implementation | Historical guidance | NHS figures |', '| --- | --- | --- | --- |');
    for (const {name,kind,summary,source,guide,figures} of group) {
      const link = '[' + name + '](../../' + pagePath + '?component=' + name + ')' + (kind === 'component' ? '' : ' (' + kind + ')');
      const ref = guide.link ? guide.authority + ' · ' + links[guide.status] + ' · [' + clean(guide.title) + (guide.page ? ', p. ' + guide.page : '') + '](../../' + guide.link.replace(/\/(?=#|$)/, '.md') + ')' : links[guide.status];
      const media = figures.map((f,i) => '[' + (f.match === 'related' ? 'Related ' : 'Image ') + (i+1) + '](../../' + f.local_path + ')').join(' · ');
      lines.push('| ' + link + ' | [' + itemType(kind) + '](' + source + ') · ' + clean(summary) + ' | ' + ref + '. ' + clean(guide.note) + ' | ' + (media || '—') + ' |');
    }
    lines.push('');
  }
  return lines.join('\n');
}
function itemType(kind) {
  return kind === 'component' ? 'React source' : 'Example source';
}

function checkCatalogue() {
  const rows = getCatalogue();
  assert(read(inventoryPath) === inventory(rows), 'Regenerate the component index');
  assert.deepEqual(json('site/assets/cui-catalogue.json'), rows, 'Regenerate the reader');
  const index = read('site/derived/inventories/clinical-cui-gallery/index.html');
  const targets = new Set();
  const figures = new Map();
  for (const row of rows) {
    assert(index.includes('/clinical-cui-gallery/?component=' + row.name + '"'), row.name);
    if (row.guide.link) targets.add(row.guide.link);
    for (const item of row.figures) figures.set(item.local_path, item.sha256);
  }
  for (const target of targets) {
    const [doc, anchor] = target.split('#');
    assert(read(join('site', doc, 'index.html')).includes('id="' + anchor + '"'), target);
  }
  for (const [path,sha] of figures) {
    assert.equal(createHash('sha256').update(readFileSync(join('site/linked-repo', path))).digest('hex'), sha, path);
  }
  console.log('Checked ' + rows.length + ' examples, ' + targets.size + ' guide pages and ' + figures.size + ' NHS images.');
}

export function publishCatalogue(docs, destination) {
  const rows = getCatalogue();
  const byDocument = new Map();
  for (const {guide} of rows) {
    if (!guide.link?.includes('#pdf-page-')) continue;
    const path = guide.path.split('#')[0];
    if (!byDocument.has(path)) byDocument.set(path, new Set());
    byDocument.get(path).add(guide.page);
  }
  for (const [path,pages] of byDocument) markPages(path, docs, pages);
  mkdirSync(destination, {recursive:true});
  const assetRoot = basename(destination) === 'assets' ? join(docs,'linked-repo') : destination;
  for (const f of new Map(rows.flatMap(item => item.figures.map(f => [f.local_path,f]))).values()) {
    const input = join(assetRoot, f.local_path);
    assert.equal(realpathSync(input), resolve(input));
    assert.equal(createHash('sha256').update(readFileSync(input)).digest('hex'),f.sha256,f.local_path);
  }
  writeFileSync(join(destination, 'cui-catalogue.json'), JSON.stringify(rows) + '\n');
  console.log('Prepared ' + rows.length + ' gallery entries and ' + byDocument.size + ' page-linked documents.');
}

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  switch (process.argv[2]) {
    case '--write': writeFileSync(join(root, inventoryPath), inventory(getCatalogue())); break;
    case '--check': checkCatalogue(); break;
    case '--publish': publishCatalogue(join(root, 'docs'), join(root, 'docs/assets')); break;
    default: throw new Error('Use --publish, --write or --check');
  }
}
