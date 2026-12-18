// A single live frame for the selected component. Archives stay outside the frame.
(() => {
  const assets = new URL('.', document.currentScript.src);
  const base = new URL('../', assets);
  const images = new URL(assets.pathname.endsWith('/_llm-wiki-assets/') ? '_llm-wiki-assets/' : 'linked-repo/', base);
  const prefix = 'wiki/controls/clinical-cui-gallery/';
  const galleryURL = name => new URL(prefix + '?component=' + encodeURIComponent(name), base);
  const instances = new WeakSet();
  let catalogue;
  const shortcuts = ['PatientBanner', 'DateInput', 'MedicationLine', 'DecisionSupportStatusIndicator'];
  const normalise = str => str.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
  const byFrame = new WeakMap();
  function node(name, text, cls) {
    const el = document.createElement(name);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  function link(text, url, cls) {
    const a = node('a', text, cls);
    a.href = url;
    return a;
  }
  function action(text, fn, cls = '') {
    const b = node('button', text, cls);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  // Static markup only. Catalogue strings and author-supplied filenames are never parsed as HTML.
  function draw(host, records) {
    const all = new Map(records.map(row => [row.name, row]));
    const home = host.hasAttribute('data-home');
    const wanted = new URL(location.href).searchParams.get('component');
    let current = all.get(wanted) || all.get('PatientBanner');
    let matched = records;
    let frame;
    let theme = 'light';
    let full = false;
    host.innerHTML = `
      <div class="cl-tools" role="search" aria-label="Clinical CUI gallery">
        <label class="cl-search">
          <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          <input type="search" aria-label="Search components or rules" placeholder="Search components or rules" autocomplete="off" spellcheck="false">
        </label>
        <select aria-label="Component area" class="cl-area"><option value="">All areas</option></select>
        <select aria-label="Evidence filter" class="cl-evidence">
          <option value="">All evidence</option>
          <option value="microsoft">Microsoft guidance</option>
          <option value="direct">Direct guidance</option>
          <option value="related">Related guidance</option>
          <option value="illustrated">With NHS figures</option>
          <option value="paired">Microsoft + NHS</option>
          <option value="extension">No original match found</option>
        </select>
        <button class="cl-browse" type="button" aria-expanded="false" aria-controls="cl-results">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2"/></svg><span>Browse all</span>
        </button>
      </div>
      <div class="cl-choices">
        <div class="cl-picks"></div>
        <div class="cl-filtered" hidden>
          <span role="status"></span><button type="button">Clear filters</button>
        </div>
      </div>
      <div class="cl-results" id="cl-results" hidden aria-label="Matching components" role="region"></div>
      <p class="cl-feedback" role="status" hidden></p>
      <div class="cl-panel">
        <div class="cl-heading">
          <div>
            <div class="cl-category"></div>
            <div class="cl-name" role="heading" aria-level="3" aria-live="polite"></div>
          </div>
          <div class="cl-pagination">
            <button type="button" aria-label="Previous component" title="Previous component"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
            <span></span>
            <button type="button" aria-label="Next component" title="Next component"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button>
          </div>
        </div>
        <div class="cl-description"></div>
        <div class="cl-pair">
          <div class="cl-demo">
            <div class="cl-stage">
              <div class="cl-bar">
                <strong>Live example</strong>
                <button class="cl-reset" title="Restore the initial example" type="button"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 1.7 7M4 4v6h6"/></svg>Reset</button>
                <button class="cl-theme" title="Switch the example theme and reset its state" type="button">Dark</button>
                <button class="cl-expand" type="button">Expand</button>
              </div>
              <div class="cl-window"></div>
              <div class="cl-message" role="status"></div>
              <div class="cl-safety">Fictional data only. Do not enter personal details. <span>Ctrl + Esc leaves the example.</span></div>
            </div>
          </div>
          <aside class="cl-evidence-note" aria-label="Historical comparison"></aside>
        </div>
        <div class="cl-links"></div>
      </div>
      <div class="cl-footer"></div>`;
    const q = sel => host.querySelector(sel);
    const search = q('input');
    const area = q('.cl-area');
    const evidence = q('.cl-evidence');
    const results = q('.cl-results');
    const browse = q('.cl-browse');
    const picks = q('.cl-picks');
    const filtered = q('.cl-filtered');
    const feedback = q('.cl-feedback');
    const panel = q('.cl-panel');
    const stage = q('.cl-stage');
    const demo = q('.cl-demo');
    const win = q('.cl-window');
    const expand = q('.cl-expand');
    const reset = q('.cl-reset');
    const tone = q('.cl-theme');
    const message = q('.cl-message');
    // The top layer keeps the frame connected and preserves its current controls.
    const maximisable = 'showPopover' in stage;
    expand.setAttribute('aria-expanded', 'false');
    if (maximisable) stage.setAttribute('popover', 'manual');
    const searchIndex = new Map(records.map(item => [item.name, normalise([item.title, item.name, item.category,
      item.summary, item.guide.title, item.guide.reference, item.guide.note].join(' '))]));
    const isMicrosoft = row => row.guide.authority === 'Microsoft Health CUI';
    const checks = {
      microsoft: isMicrosoft, illustrated: row => row.figures.length > 0,
      paired: row => isMicrosoft(row) && row.figures.length > 0,
      direct: row => row.guide.status === 'direct', related: row => row.guide.status === 'related',
      extension: row => row.guide.status === 'extension',
    };
    for (const title of [...new Set(records.map(r => r.category))].sort()) {
      area.add(new Option(title + ' (' + records.filter(r => r.category === title).length + ')', title));
    }
    shortcuts.forEach(name => {
      const row = all.get(name);
      const button = action(name === 'DecisionSupportStatusIndicator' ? 'Decision support' : row.title,
        () => { clear(); select(row); });
      button.dataset.pick = name;
      picks.append(button);
    });
    q('.cl-footer').append(link('Text index', new URL('derived/inventories/clinical-cui-gallery/', base)));
    if (home) q('.cl-footer').prepend(link('Full gallery', galleryURL(current.name), 'cl-open'));
    function setList(open) {
      results.hidden = !open;
      browse.setAttribute('aria-expanded', String(open));
      browse.querySelector('span').textContent = open ? 'Close list' : 'Browse ' + matched.length;
    }
    function showResults() {
      const entries = document.createDocumentFragment();
      for (const row of matched) {
        const choice = action('', () => { select(row); browse.focus({preventScroll:true}); }, 'cl-entry');
        choice.dataset.name = row.name;
        choice.append(node('span', row.title), node('small', row.name));
        choice.setAttribute('aria-current', String(row === current));
        entries.append(choice);
      }
      results.replaceChildren(entries);
      results.scrollTop = 0;
      setList(matched.length > 0);
    }
    function clear() {
      area.value = evidence.value = search.value = '';
      matched = records;
      filtered.hidden = true;
      picks.hidden = false;
      feedback.hidden = true;
      panel.hidden = false;
      setList(false);
    }
    function filter() {
      const term = search.value.trim();
      const words = term.split(/\s+/).map(normalise);
      const active = Boolean(term || area.value || evidence.value);
      if (!active) { clear(); select(current, false); return; }
      const valid = checks[evidence.value] || (() => true);
      matched = records.filter(r => (!area.value || r.category === area.value) && valid(r) &&
        words.every(word => searchIndex.get(r.name).includes(word)));
      if (term) {
        const query = normalise(term);
        const rank = r => normalise(r.name) === query ? 0 :
          normalise(r.name).startsWith(query) ? 1 : normalise(r.name).includes(query) ? 2 : 3;
        matched.sort((a,b) => rank(a) - rank(b));
      }
      picks.hidden = true;
      filtered.hidden = false;
      filtered.querySelector('span').textContent = matched.length + (matched.length === 1 ? ' match' : ' matches');
      feedback.hidden = Boolean(matched.length);
      feedback.textContent = matched.length ? '' : 'No components match. Try a shorter name or clear the filters.';
      panel.hidden = !matched.length;
      if (matched.length) select(matched[0]);
      showResults();
      if (matched.length === 1) setList(false);
    }
    function choose(index) {
      if (!matched.length) return;
      select(matched[(index + matched.length) % matched.length]);
    }
    function load() {
      if (frame) byFrame.delete(frame);
      const url = new URL('clinical-cui/gallery.html', assets);
      url.searchParams.set('component', current.name);
      url.searchParams.set('theme', theme);
      frame = node('iframe');
      frame.title = current.title + ' · Clinical CUI example';
      frame.setAttribute('sandbox','allow-scripts');
      frame.setAttribute('allow', "microphone 'none'; camera 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'");
      frame.referrerPolicy = 'no-referrer';
      frame.src = url.href;
      frame.dataset.name = current.name;
      message.textContent = 'Loading example…';
      byFrame.set(frame, (data) => {
        if (data.component !== current.name) return;
        if (data.type === 'cui:resize' && Number.isSafeInteger(data.height) && data.height > 0) {
          frame.style.height = Math.max(165, Math.min(505, data.height + 2)) + 'px';
        }
        if (data.type === 'cui:ready') message.textContent = '';
        if (data.type === 'cui:error') message.textContent = 'This example could not load. Try Reset or follow the source link.';
        if (data.type === 'cui:exit') { if (full) maximise(false); else reset.focus(); }
      });
      win.replaceChildren(frame);
    }
    function maximise(next) {
      full = next;
      // Reserve the previous frame height while the same element is in the top layer.
      if (maximisable && full) {
        demo.style.minHeight = demo.offsetHeight + 'px';
        stage.showPopover();
      }
      if (maximisable && !full) {
        stage.hidePopover();
        demo.style.minHeight = '';
      }
      stage.classList.toggle('cl-full', full);
      expand.textContent = full ? 'Collapse' : 'Expand';
      expand.setAttribute('aria-expanded', String(full));
      expand.focus({ preventScroll:true });
      if (!full) expand.scrollIntoView({block:'nearest'});
    }
    function compare(row) {
      const { guide, figures } = row;
      const box = q('.cl-evidence-note');
      box.replaceChildren();
      const title = isMicrosoft(row) ? 'Microsoft Health CUI' : guide.link ? (guide.authority || 'NHS guidance') : 'Later implementation';
      const source = node('section', undefined, 'cl-guide');
      source.append(node('strong', title), node('div', {direct:'Direct guidance',related:'Related topic',extension:'No original match found'}[guide.status], 'cl-match'));
      if (guide.link) {
        source.append(link(guide.title, new URL(guide.link, base)));
        const detail = [guide.edition, guide.reference, guide.page ? 'PDF p. ' + guide.page : null].filter(Boolean);
        if (detail.length) source.append(node('small', detail.join(' · ')));
      }
      source.append(node('p', guide.note));
      if (guide.link && !isMicrosoft(row)) source.append(node('small', 'No matching Microsoft edition identified.'));
      box.append(source);
      if (!figures.length) {
        box.append(node('p', 'No verified NHS illustration for this component.', 'cl-missing'));
        return;
      }
      const media = node('section', undefined, 'cl-figures');
      media.append(node('strong', 'NHS illustrations'));
      for (const item of figures) {
        const figure = node('div', undefined, 'cl-figure');
        const img = node('img');
        img.alt = item.alt;
        img.src = new URL(item.local_path, images).href;
        const caption = (item.match === 'related' ? 'Related · ' : '') + item.title + (item.page ? ' · p. ' + item.page : '');
        figure.append(img, link(caption, item.original_url));
        if (item.edition) figure.append(node('small', item.edition));
        media.append(figure);
      }
      box.append(media);
      media.dispatchEvent(new CustomEvent('cui:figures', {bubbles:true}));
    }
    function select(row, sync = true) {
      const changed = row !== current;
      current = row;
      setList(false);
      if (sync) {
        const url = new URL(location.href);
        url.searchParams.set('component', row.name);
        history.replaceState(history.state, '', url);
      }
      const index = matched.indexOf(row);
      q('.cl-pagination span').textContent = (index + 1) + ' / ' + matched.length;
      host.querySelectorAll('.cl-pagination button').forEach(btn => btn.disabled = matched.length < 2);
      picks.querySelectorAll('button').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.pick === row.name)));
      if (!changed && frame) return;
      q('.cl-category').textContent = row.category + (row.kind === 'component' ? '' : row.kind === 'utility' ? ' · Scripted utility' : ' · Combined example');
      q('.cl-name').textContent = row.title;
      q('.cl-description').textContent = row.summary;
      const links = q('.cl-links');
      links.replaceChildren(link(row.name + ' ↗', row.source, 'cl-code'));
      if (row.documentation) links.append(link('Component notes ↗', row.documentation));
      links.append(link('Link to this example', galleryURL(row.name)));
      if (home) q('.cl-open').href = galleryURL(row.name);
      compare(row);
      load();
    }
    search.addEventListener('input', filter);
    area.addEventListener('change', filter);
    evidence.addEventListener('change', filter);
    browse.addEventListener('click', () => {
      if (!matched.length) { clear(); select(current,false); }
      if (results.hidden) showResults();
      else setList(false);
    });
    filtered.querySelector('button').addEventListener('click', () => { clear(); select(current,false); search.focus(); });
    search.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' && matched.length) {
        event.preventDefault();
        if (results.hidden) showResults();
        results.firstElementChild.focus();
      } else if (event.key === 'Enter' && matched.length) { event.preventDefault(); choose(0); }
      else if (event.key === 'Escape') { event.preventDefault(); setList(false); }
    });
    results.addEventListener('keydown', event => {
      if (event.key === 'Escape') { setList(false); search.focus(); return; }
      const buttons = [...results.children];
      const here = buttons.indexOf(event.target);
      const cols = Math.max(1, buttons.filter(btn => btn.offsetTop === buttons[0].offsetTop).length);
      const next = {ArrowDown:here+cols, ArrowUp:here-cols, ArrowRight:here+1, ArrowLeft:here-1, Home:0, End:buttons.length-1}[event.key];
      if (Number.isInteger(next)) {
        event.preventDefault();
        const highlighted = Math.max(0, Math.min(next, buttons.length-1));
        buttons[highlighted].focus();
      }
    });
    const controls = host.querySelectorAll('.cl-pagination button');
    controls[0].addEventListener('click', () => choose(matched.indexOf(current)-1));
    controls[1].addEventListener('click', () => choose(matched.indexOf(current)+1));
    reset.addEventListener('click', load);
    tone.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      tone.textContent = theme === 'dark' ? 'Light' : 'Dark';
      load();
    });
    expand.addEventListener('click', () => maximise(!full));
    stage.addEventListener('keydown', event => {
      if (event.key === 'Escape' && full) maximise(false);
    });
    clear();
    select(current,false);
    if (wanted && !all.has(wanted)) {
      feedback.textContent = 'That component was not found. Showing the patient banner.';
      feedback.hidden = false;
    }
  }

  window.addEventListener('message', event => {
    if (event.origin !== 'null' || !event.source || !event.data?.type?.startsWith?.('cui:')) return;
    for (const frame of document.querySelectorAll('.cui-library iframe')) {
      if (event.source === frame.contentWindow) byFrame.get(frame)?.(event.data);
    }
  });
  function render() {
    document.querySelectorAll('.cui-library[data-catalogue]').forEach(host => {
      if (instances.has(host)) return;
      instances.add(host);
      catalogue ??= fetch(new URL('cui-catalogue.json', assets)).then(r => {
        if (!r.ok) throw Error('Gallery index unavailable');
        return r.json();
      });
      catalogue.then(rows => { if (host.isConnected) draw(host, rows); }).catch(() => {
        catalogue = null;
        instances.delete(host);
        host.prepend(node('p', 'Live examples unavailable. Use the text index below.', 'cl-feedback'));
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
  window.document$?.subscribe(render);
  document.addEventListener('astro:page-load', render);
})();
