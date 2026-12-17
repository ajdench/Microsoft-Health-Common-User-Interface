// Check publication consistency, canonical provenance and the two mandatory built routes.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, globSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import Ajv from "ajv/dist/2020.js";
import { schemaDiscoveryFailures } from "./graph-schema-discovery.mjs";

const site = process.env.SITE_DIR || "site";
const read = path => readFileSync(path, "utf8");
const json = path => JSON.parse(read(path));
const assets = join(site, "assets/graphify");
const raw = json("graphify-out/graph.json");
const graph = json(join(assets, "graph.json"));
const summary = json(join(assets, "summary.json"));
const ajv = new Ajv({ strict: true, allowUnionTypes: true });
for (const [name, content] of [["graph-publication", graph], ["graph-publication-summary", summary]]) {
  const validate = ajv.compile(json("schema/" + name + "-v1.json"));
  assert.ok(validate(content), ajv.errorsText(validate.errors));
}
assert.ok(read("GRAPH_REPORT.md").startsWith("# Health CUI graph"));
assert.equal(graph.built_at_commit, summary.builtAtCommit);
if (existsSync(".git")) {
  assert.equal(summary.builtAtCommit, execFileSync("git", ["rev-parse", "HEAD"], {encoding: "utf8"}).trim(),
    "Rebuild graph against the current baseline");
}
assert.deepEqual(schemaDiscoveryFailures(process.cwd(), graph), []);
assert.deepEqual(graph.nodes.slice(0, raw.nodes.length), raw.nodes);
assert.deepEqual(graph.links.slice(0, raw.links.length), raw.links);
const ids = new Set(graph.nodes.map(n => n.id));
assert.equal(ids.size, graph.nodes.length, "Duplicate graph node");
assert.equal(summary.status, "ok");
assert.equal(summary.nodes, ids.size);
assert.equal(summary.edges, graph.links.length);
assert.equal(summary.communities, new Set(graph.nodes.map(n => n.community)).size);
const pages = new Set(globSync("wiki/**/*.md"));
const sources = new Set([...read("wiki/sources.md").matchAll(/^\| (SRC-\d+) \|/gm)].map(match => match[1]));
for (const node of graph.nodes) {
  if (node.kind === "Page") {
    assert.ok(pages.delete(node.id), node.id);
    assert.equal(node.source_sha256, createHash("sha256").update(readFileSync(node.source_file)).digest("hex"));
  }
  if (node.kind === "Source") {
    assert.ok(sources.delete(node.id), node.id);
    assert.equal(node.route, "wiki/sources/#" + node.id.toLowerCase());
  }
  if (node.route) {
    assert.match(node.route, /^(wiki|raw|derived)\/[\w/-]*(#[\w-]+)?$/);
    const [route, fragment] = node.route.split("#");
    const target = join(site, route, "index.html");
    assert.ok(existsSync(target), "Missing graph destination " + target);
    if (fragment) assert.ok(read(target).includes('id="' + fragment + '"'), node.route);
  }
}
assert.equal(pages.size, 0, "Missing wiki nodes");
assert.equal(sources.size, 0, "Missing source nodes");
const relations = {};
for (const link of graph.links) {
  assert.ok(ids.has(link.source) && ids.has(link.target), JSON.stringify(link));
  relations[link.relation] = (relations[link.relation] || 0) + 1;
}
assert.deepEqual(summary.relations, relations);
for (const name of ["links to", "cites source", "defines source", "filesystem contains", "nav contains", "references file"]) {
  assert.ok(relations[name] > 0, "Missing graph layer " + name);
}
for (const name of ["graphify/graph.json", "graphify/summary.json", "graph-view.js", "graph-view.css",
  "graph-theme.js", "graph-theme.css", "vendor/vis-network.min.js", "vendor/3d-force-graph.min.js"]) {
  assert.ok(readFileSync(join("docs/assets", name)).equals(readFileSync(join(site, "assets", name))), name);
}
for (const [route, view, filename, vendor] of [
  ["two-dimensional", "2d", "graph.html", "vis-network"],
  ["three-dimensional", "3d", "graph-3d.html", "3d-force-graph"],
]) {
  assert.ok(read(join(site, "graph", route, "index.html")).includes('data-graph-view="' + view + '"'), route);
  const frame = read(join(assets, filename));
  assert.equal(frame, read(join("docs/assets/graphify", filename)));
  assert.ok(frame.includes("../vendor/" + vendor + ".min.js") && frame.includes("../graph-view.js"), filename);
  assert.doesNotMatch(frame, /(?:src|href)=["'](?:https?:)?\/\//i);
}
console.log("Both graph views verified against publication v1", summary.nodes, "records,", summary.edges, "links");
