// Health CUI publication adapter for DenchCo graph-publication v1.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { scriptSafeJson } from "./html-script-json.mjs";
import { deriveAppearance } from "./wiki-appearance.mjs";
import { maintainedSchemas, schemaSourceUrl } from "./graph-schema-discovery.mjs";

const root = process.cwd();
const read = path => JSON.parse(readFileSync(path, "utf8"));
const input = read("graphify-out/graph.json");
if (input.publicationSchemaVersion !== "1.0" || !input.nodes.length || !input.links.length) {
  throw Error("Generate a non-empty v1 graph with scripts/graphify-update.py before publishing");
}
const head = spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" });
const revision = head.status === 0 ? head.stdout.trim() : null;
const { nodes, links } = input;
const graphifyEdgeCount = links.length;
const schemas = maintainedSchemas(root);
if (schemas.length) {
  const community = Math.max(...nodes.map(node => node.community)) + 1;
  const group = { community, community_name: "Schemas" };
  const folder = { id: "directory:schema", label: "Schemas", source_file: "schema",
    kind: "Folder", degree: schemas.length, ...group };
  nodes.push(folder);
  for (const record of schemas) {
    nodes.push({ ...record, ...group, kind: "Schema", degree: 1, source_url: schemaSourceUrl(root, record, revision) });
    links.push({ source: folder.id, target: record.id, relation: "filesystem contains",
      confidence: "EXTRACTED", source_file: record.source_file });
  }
}

const count = kind => nodes.filter(node => node.kind === kind).length;
const relations = {};
for (const edge of links) relations[edge.relation] = (relations[edge.relation] ?? 0) + 1;
const summary = {
  publicationSchemaVersion: "1.0", status: "ok", builtAtCommit: revision,
  nodes: nodes.length, edges: links.length, communities: new Set(nodes.map(n => n.community)).size,
  sourceFiles: new Set(nodes.map(n => n.source_file).filter(Boolean)).size, relations,
  interconnections: {
    graphifyEdgeCount, schemaDocumentNodeCount: schemas.length, markdownDocumentNodeCount: count("Page"),
    markdownLinkEdgeCount: relations["links to"] ?? 0, sourceReferenceNodeCount: count("Source"),
    sourceReferenceEdgeCount: (relations["defines source"] ?? 0) + (relations["cites source"] ?? 0),
    navNodeCount: count("Navigation"), navEdgeCount: relations["nav contains"] ?? 0,
    fileHierarchyNodeCount: count("Folder"), fileHierarchyEdgeCount: relations["filesystem contains"] ?? 0,
    fileReferenceEdgeCount: relations["references file"] ?? 0,
  },
};
const appearance = deriveAppearance(read("config/wiki-appearance.json"));
const theme = {
  fallbackScheme: appearance.config.appearance === "dark" ? "slate" : "default",
  palettes: {
    default: { ...appearance.light, hover: appearance.light.accentLightest },
    slate: { ...appearance.dark, hover: appearance.dark.accentLightest },
  },
};

function frame(dimension, renderer) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Health CUI knowledge graph · ${dimension}</title>
<link rel="stylesheet" href="../graph-view.css">
<link rel="stylesheet" href="../graph-theme.css">
<script id="graph-theme-config" type="application/json">${scriptSafeJson(theme)}</script>
<script src="../graph-theme.js"></script>
<script defer src="../vendor/${renderer}.min.js"></script>
<script defer src="../graph-view.js"></script>
</head>
<body data-view="${dimension}">
<div id="scene" aria-label="${dimension} map of Health CUI links"></div>
<aside id="panel" aria-label="Find and inspect records">
  <form role="search">
    <input id="search" type="search" placeholder="Find a topic or source" aria-label="Find a topic or source" autocomplete="off">
    <button id="reset" type="reset">Reset</button>
  </form>
  <div id="search-results" hidden></div>
  <div id="info" aria-live="polite" hidden></div>
</aside>
<div id="tools" role="group" aria-label="Zoom">
  <button id="zoom-in" aria-label="Zoom in">+</button>
  <button id="zoom-out" aria-label="Zoom out">−</button>
</div>
<div id="status" role="status">Loading records…</div>
</body>
</html>
`;
}

const out = "docs/assets/graphify";
mkdirSync(out, { recursive: true });
const put = (name, obj) => writeFileSync(out + "/" + name, typeof obj === "string" ? obj : JSON.stringify(obj, null, 2) + "\n");
put("graph.json", { ...input, built_at_commit: revision });
put("summary.json", summary);
put("graph.html", frame("2D", "vis-network"));
put("graph-3d.html", frame("3D", "3d-force-graph"));
console.log("Published Graphify", summary.nodes, "records and", summary.edges, "links");
