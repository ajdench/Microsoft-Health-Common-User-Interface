// Both embedded views fetch the same versioned publication, including on Pages subpaths.
(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const scene = byId("scene");
  const info = byId("info");
  const search = byId("search");
  const results = byId("search-results");
  const status = byId("status");
  const use3D = document.body.dataset.view === "3D";
  const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320;
  const palette = ["#07569b", "#ac3e5f", "#006f61", "#7853a1", "#a85c05", "#465968", "#4d701d", "#a74319", "#0a758a", "#725041"];
  const lineEnd = end => end.id ?? end;
  const colour = node => graphTheme.color(palette[node.community % palette.length]);
  const tooltip = label => {
    const element = document.createElement("span");
    element.textContent = label;
    return element;
  };

  // Cluster centres follow an ellipse. Place the most connected member at each centre.
  function arrange(nodes) {
    const groups = new Map();
    for (const node of nodes) {
      if (!groups.has(node.community)) groups.set(node.community, []);
      groups.get(node.community).push(node);
    }
    const sorted = [...groups.values()].sort((a, b) => b.length - a.length);
    sorted.forEach((group, i) => {
      const angle = 2 * Math.PI * (i - 1) / Math.max(1, groups.size - 1);
      group.sort((a, b) => b.degree - a.degree).forEach((node, j) => {
        const radius = 20 * Math.sqrt(j);
        node.hub = j === 0;
        node.x = (i ? 315 * Math.cos(angle) : 0) + radius * Math.cos(2.4 * j);
        node.y = (i ? 215 * Math.sin(angle) : 0) + radius * Math.sin(2.4 * j);
        node.z = (i ? 120 * Math.sin(2 * angle) : 0) + radius * Math.cos(1.8 * j);
      });
    });
  }

  function flatView({ nodes, links }, select) {
    const shortNames = new Map([
      ["From NHS guidance to React controls", "React controls"],
      ["Offline-first PWA Stack Recommendation", "Offline apps"],
      ["NHS guidance editions recovered through Clinical CUI", "NHS editions"],
    ]);
    const items = new vis.DataSet(nodes.map(node => ({
      id: node.id, x: node.x, y: node.y, shape: "dot", size: 4 + Math.sqrt(node.degree),
      title: tooltip(node.label),
      label: node.hub ? shortNames.get(node.community_name) || node.community_name : "",
    })));
    const network = new vis.Network(scene, {
      nodes: items, edges: links.map(edge => ({ from: edge.source, to: edge.target })),
    }, {
      physics: false, layout: { improvedLayout: false },
      interaction: { hover: true, tooltipDelay: 80 },
      edges: { smooth: false, width: 0.8 },
      nodes: { borderWidth: 1, font: { size: 13 } },
    });
    graphTheme.subscribe(theme => {
      items.update(nodes.map(node => ({
        id: node.id,
        color: { background: colour(node), border: theme.surface, highlight: theme.focus, hover: theme.accent },
        font: { color: theme.text, background: theme.background },
      })));
      network.setOptions({ edges: { color: { color: theme.muted, opacity: 0.19, highlight: theme.focus } } });
    });
    network.on("click", event => select(event.nodes[0]));
    function sizeLabels() {
      const size = Math.max(10, Math.min(22, (innerWidth < 680 ? 11 : 13) / network.getScale()));
      network.setOptions({ nodes: { font: { size } } });
    }
    const fit = () => { network.fit({ animation: false }); sizeLabels(); };
    network.on("zoom", sizeLabels);
    fit();
    addEventListener("resize", () => requestAnimationFrame(fit));
    return {
      focus(node) {
        network.selectNodes([node.id]);
        network.setOptions({ nodes: { font: { size: 10 } } });
        network.focus(node.id, { scale: 1.5, animation: duration ? {duration} : false,
          offset: { x: innerWidth > 680 ? 140 : 0, y: innerWidth > 680 ? 0 : 55 } });
      },
      zoom(factor) { network.moveTo({ scale: network.getScale() * factor }); sizeLabels(); },
      reset() { network.unselectAll(); fit(); },
    };
  }

  function spatialView({ nodes, links }, select) {
    const graph = new ForceGraph3D(scene, { rendererConfig: { antialias: false, preserveDrawingBuffer: true } })
      .width(innerWidth).height(innerHeight).showNavInfo(false)
      .nodeLabel(node => tooltip(node.label))
      .nodeVal(node => 1 + Math.sqrt(node.degree))
      .nodeRelSize(4.2).nodeResolution(6).nodeOpacity(1).linkOpacity(0.25)
      .cooldownTicks(0).enableNodeDrag(false)
      .onNodeClick(node => select(node.id)).onBackgroundClick(() => select())
      .graphData({ nodes, links });
    // The layout is fixed. Let the GPU sleep between navigation and pointer gestures.
    let selected, idle;
    function draw() {
      graph.resumeAnimation();
      clearTimeout(idle);
      idle = setTimeout(() => graph.pauseAnimation(), duration + 180);
    }
    for (const event of ["pointerdown", "pointermove", "wheel", "touchmove"]) {
      scene.addEventListener(event, draw, { passive: true });
    }
    const isActive = link => selected && [lineEnd(link.source), lineEnd(link.target)].includes(selected.id);
    graphTheme.subscribe(theme => {
      graph.backgroundColor(theme.background)
        .nodeColor(node => node === selected ? theme.focus : colour(node))
        .linkColor(link => isActive(link) ? theme.accent : theme.muted);
      draw();
    });
    const fit = () => { graph.zoomToFit(0, 26); draw(); };
    requestAnimationFrame(fit);
    addEventListener("resize", () => { graph.width(innerWidth).height(innerHeight); fit(); });
    return {
      focus(node) {
        selected = node;
        graph.linkWidth(link => isActive(link) ? 2 : 0);
        graph.cameraPosition({ x: node.x, y: node.y, z: node.z + 245 }, node, duration);
        draw();
      },
      zoom(factor) {
        const position = graph.camera().position.clone();
        const target = graph.controls().target;
        graph.cameraPosition(position.sub(target).divideScalar(factor).add(target), target, 0);
        draw();
      },
      reset() { selected = null; graph.linkWidth(0); fit(); },
    };
  }

  function append(container, tag, label) {
    const el = document.createElement(tag);
    el.textContent = label;
    container.append(el);
    return el;
  }

  async function main() {
    const response = await fetch("graph.json");
    if (!response.ok) throw Error("Missing graph data");
    const data = await response.json();
    const { nodes, links } = data;
    if (data.publicationSchemaVersion !== "1.0" || !nodes.length || !links.length) throw Error("Invalid graph");
    const records = new Map(nodes.map(node => [node.id, node]));
    const neighbors = new Map(nodes.map(node => [node.id, []]));
    for (const edge of links) {
      neighbors.get(edge.source).push([edge.target, edge.relation]);
      neighbors.get(edge.target).push([edge.source, "Incoming · " + edge.relation]);
    }
    arrange(nodes);
    const view = (use3D ? spatialView : flatView)(data, select);
    const selectedRecord = (container, key, relation) => {
      const node = records.get(key);
      const button = append(container, "button", node.label);
      append(button, "small", relation || node.kind);
      button.onclick = () => select(key);
    };

    function select(key) {
      const node = records.get(key);
      results.hidden = true;
      info.hidden = !node;
      if (!node) return view.reset();
      search.value = node.label;
      info.replaceChildren();
      append(info, "b", node.label);
      append(info, "small", node.kind + " · " + node.degree + " connections");
      if (node.route && /^(wiki|raw|derived)\/[\w/-]+(#[\w-]+)?$/.test(node.route)) {
        const open = append(info, "a", node.kind === "Source" ? "Open source record" : "Open page");
        open.href = "../../" + node.route;
        open.target = "_top";
      }
      if (node.schema_id) append(info, "small", node.schema_id);
      if (node.source_file) append(info, "small", node.source_file);
      append(info, "b", "Connections");
      for (const [id, relation] of neighbors.get(key)) selectedRecord(info, id, relation);
      info.scrollTop = 0;
      view.focus(node);
    }

    function find() {
      const term = search.value.trim().toLowerCase();
      results.replaceChildren();
      info.hidden = true;
      results.hidden = !term;
      if (!term) return;
      const found = nodes.filter(n => [n.label, n.id, n.source_file, n.schema_id]
        .some(v => v?.toLowerCase().includes(term)));
      const rank = node => node.label.toLowerCase() === term ? 0 : node.kind === "Page" ? 1 : 2;
      found.sort((a, b) => rank(a) - rank(b));
      for (const node of found) selectedRecord(results, node.id);
      if (!found.length) append(results, "small", "No matching records");
    }
    search.oninput = find;
    search.onfocus = () => search.select();
    search.form.onsubmit = event => { event.preventDefault(); find(); results.querySelector("button")?.click(); };
    search.form.onreset = () => select();
    document.addEventListener("keydown", event => { if (event.key === "Escape") search.form.reset(); });
    byId("zoom-in").onclick = () => view.zoom(1.35);
    byId("zoom-out").onclick = () => view.zoom(1 / 1.35);
    status.textContent = nodes.length + " records · " + links.length + " links";
    status.dataset.ready = "true";
  }
  main().catch(error => {
    status.textContent = "Graph unavailable. Use the text summary below.";
    status.dataset.error = "true";
    console.error(error);
  });
})();
