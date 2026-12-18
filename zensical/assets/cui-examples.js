// Enhance the same Markdown in both readers. Without scripts the original figures remain.
(() => {
  const assets = new URL('clinical-cui/', document.currentScript.src);
  const labels = new Map([['patient', 'Patient banner'], ['medicine', 'Medication line'], ['support', 'Decision support']]);

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // Each sandbox has an opaque origin. Only accept bounded sizes from its own window.
  window.addEventListener('message', event => {
    if (event.origin !== 'null' || event.data?.type !== 'cui:resize') return;
    const height = event.data.height;
    if (!Number.isSafeInteger(height) || height < 40 || height > 2400) return;
    for (const frame of document.querySelectorAll('iframe.cui-control')) {
      if (frame.contentWindow === event.source) frame.style.height = height + 'px';
    }
  });

  function mount(panel) {
    const kind = panel.dataset.example;
    if (!labels.has(kind) || panel.querySelector('iframe.cui-control')) return;
    if (panel.classList.contains('cui-example')) {
      panel.prepend(element('div', 'cui-kicker cui-historic', 'NHS guide · 2015'));
    }
    const header = element('div', 'cui-kicker cui-working', 'Live React control');
    header.append(element('span', 'cui-data-note', 'Fictional data'));
    const frame = element('iframe', 'cui-control');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('title', labels.get(kind) + ' · interactive example with fictional data');
    frame.setAttribute('loading', 'lazy');
    frame.src = new URL('index.html?example=' + kind, assets).href;
    panel.append(header, frame);
  }

  function gallery(root) {
    if (root.querySelector('[role="tablist"]')) return;
    const panels = [...root.querySelectorAll('.cui-example')];
    const list = element('div', 'cui-tabs');
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', 'Compare a guide illustration with a React control');
    const tabs = panels.map(panel => {
      const key = panel.dataset.example;
      panel.id = 'compare-' + key;
      panel.setAttribute('role', 'tabpanel');
      const tab = element('button', 'cui-tab', labels.get(key));
      tab.id = panel.id + '-tab';
      tab.type = 'button';
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('aria-labelledby', tab.id);
      list.append(tab);
      return tab;
    });
    function select(next) {
      tabs.forEach((tab, index) => {
        tab.setAttribute('aria-selected', String(index === next));
        tab.tabIndex = index === next ? 0 : -1;
        panels[index].hidden = index !== next;
      });
      mount(panels[next]);
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', event => {
        const target = {ArrowLeft: (i + tabs.length - 1) % tabs.length, ArrowRight: (i + 1) % tabs.length,
          Home: 0, End: tabs.length - 1}[event.key];
        if (!Number.isInteger(target)) return;
        event.preventDefault();
        select(target);
        tabs[target].focus();
      });
    });
    root.prepend(list);
    select(0);
  }

  function enlarge(img) {
    if (img.closest('button, a')) return;
    const trigger = element('button', 'cui-zoom');
    trigger.type = 'button';
    trigger.setAttribute('aria-label', 'Enlarge image. ' + img.alt);
    img.replaceWith(trigger);
    trigger.append(img);
    trigger.addEventListener('click', () => {
      const viewer = element('dialog', 'cui-viewer');
      viewer.setAttribute('aria-label', 'Enlarged image');
      const header = element('div', 'cui-viewer-bar');
      const zoom = element('button', 'cui-viewer-size', 'Actual size');
      const close = element('button', 'cui-viewer-close', 'Close');
      const pane = element('div', 'cui-viewer-pane');
      pane.tabIndex = 0;
      const large = element('img', 'cui-full');
      large.src = img.currentSrc || img.src;
      large.alt = img.alt;
      pane.append(large);
      header.append(zoom, close);
      viewer.append(header, pane, element('p', 'cui-caption', img.alt));
      document.body.append(viewer);
      zoom.addEventListener('click', () => {
        const actual = pane.classList.toggle('cui-actual');
        zoom.textContent = actual ? 'Fit to window' : 'Actual size';
        pane.scrollTo(0, 0);
      });
      close.addEventListener('click', () => viewer.close());
      viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
      viewer.addEventListener('close', () => {
        viewer.remove();
        trigger.focus({ preventScroll: true });
      }, { once: true });
      viewer.showModal();
      close.focus();
    });
  }

  function render() {
    document.querySelectorAll('.cui-gallery').forEach(gallery);
    document.querySelectorAll('.cui-example, .cui-live').forEach(panel => {
      if (!panel.closest('.cui-gallery')) mount(panel);
    });
    document.querySelectorAll('.cui-example img, .cui-screens img, .cui-figures img').forEach(enlarge);
    document.querySelectorAll('.cui-credit, .cui-live').forEach(footer => {
      if (footer.querySelector('.cui-notices')) return;
      const link = element('a', 'cui-notices', 'Licences and adaptations');
      link.href = new URL('NOTICES.txt', assets).href;
      (footer.querySelector('p') || footer).append(' ', link);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
  window.document$?.subscribe(render);
  document.addEventListener('astro:page-load', render);
})();
