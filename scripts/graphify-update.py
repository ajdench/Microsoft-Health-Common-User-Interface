"""Build a deterministic Health CUI graph from typed Markdown and explicit relationships.

Only regular wiki Markdown and the local navigation declaration are parsed. Never
invoke a repository scanner, external preprocessor, model, or raw source program.
"""
import argparse
from collections import Counter
from hashlib import sha256
from importlib.metadata import version
import json
from pathlib import Path
import posixpath
import re
import sys
import tomllib
from urllib.parse import unquote


def require(ok, message):
    if not ok:
        raise ValueError(message)


def wiki_files(directory):
    require(not directory.is_symlink() and directory.is_dir(), f"Invalid folder: {directory}")
    for path in sorted(directory.iterdir()):
        require(not path.is_symlink(), f"Cannot index a symbolic link: {path}")
        if path.is_dir():
            yield from wiki_files(path)
        elif path.suffix == ".md":
            require(path.is_file(), f"Expected a regular Markdown file: {path}")
            yield path


def route(path):
    if path.name in {"index.md", "README.md"}:
        return path.parent.as_posix() + "/"
    return path.with_suffix("").as_posix() + "/"


def extract():
    pages = {str(path): path.read_text(encoding="utf-8") for path in wiki_files(Path("wiki"))}
    nodes, edges = {}, {}

    def add(key, label, kind, source, **metadata):
        require(key not in nodes, f"Duplicate graph node: {key}")
        nodes[key] = dict(id=key, label=label, kind=kind, source_file=source,
                          file_type="document" if key in pages else "concept", **metadata)

    def link(start, end, relation, origin):
        if start != end:
            edges[start, end, relation] = dict(source=start, target=end, relation=relation,
                                               source_file=origin, confidence="EXTRACTED")

    register = "wiki/sources.md"
    row = re.compile(r'^\| (SRC-\d+) \| <span id="(src-\d+)"></span>\[([^]]+)\]', re.M)
    for match in row.finditer(pages[register]):
        key, anchor, label = match.groups()
        require(key.lower() == anchor, f"Wrong source anchor for {key}")
        add(key, label, "Source", register, route="wiki/sources/#" + anchor)
        link(register, key, "defines source", register)
    require(len(nodes) == pages[register].count("| SRC-") > 0, "Source register structure changed")

    for name, body in pages.items():
        path = Path(name)
        heading = re.search(r"^# (.+)$", body, re.M)
        require(heading, f"No heading: {name}")
        label = heading[1].removeprefix("Source Note: ")
        add(name, label, "Page", name, route=route(path), source_sha256=sha256(body.encode()).hexdigest())
        for folder in reversed(path.parents[:-1]):
            key = f"directory:{folder}"
            if key not in nodes:
                add(key, folder.name.replace("-", " ").capitalize(), "Folder", str(folder))
                if folder != Path("wiki"):
                    link(f"directory:{folder.parent}", key, "filesystem contains", name)
        link(f"directory:{path.parent}", name, "filesystem contains", name)
        visible = re.sub(r"<!--.*?-->|^```.*?^```|^~~~.*?^~~~|`[^`\n]*`", "", body, flags=re.S | re.M)
        for text, raw in re.findall(r"(?<!!)\[([^\]]+)\]\(([^)\s]+)\)", visible):
            target = unquote(raw.split("#")[0])
            rel = posixpath.normpath(posixpath.join(str(path.parent), target))
            if re.fullmatch(r"SRC-\d+", text):
                require(text in nodes and rel == register and raw.endswith("#" + text.lower()),
                        f"Unknown citation in {name}: {text}")
                link(name, text, "cites source", name)
            elif rel in pages:
                link(name, rel, "links to", name)
            elif re.fullmatch(r"derived/[\w./-]+\.md|raw/(metadata|manifests)/[\w./-]+\.json", rel):
                if rel not in nodes:
                    add(rel, text, "Linked file", rel, route=route(Path(rel)))
                link(name, rel, "references file", name)

    config = Path("zensical.toml")
    require(config.is_file() and not config.is_symlink(), "Missing regular Zensical navigation file")
    navigation = tomllib.loads(config.read_text(encoding="utf-8"))["project"]["nav"]
    aliases = {key.removesuffix("README.md") + "index.md": key for key in pages if key.endswith("README.md")}

    def visit(item, parent=None):
        if isinstance(item, list):
            for child in item:
                visit(child, parent)
        elif isinstance(item, dict):
            for title, children in item.items():
                if isinstance(children, str):
                    visit(children, parent)
                else:
                    key = f"{parent or 'nav'}/{title}"
                    visit(children, key)
                    if any(start == key for start, _, _ in edges):
                        add(key, title, "Navigation", str(config))
                        if parent:
                            link(parent, key, "nav contains", str(config))
        elif isinstance(item, str) and parent:
            name = aliases.get(item, item)
            if name in pages:
                link(parent, name, "nav contains", str(config))

    visit(navigation)
    return {"nodes": list(nodes.values()), "edges": list(edges.values())}


def build():
    require(version("graphifyy") == "0.9.118", "Use the Graphify release in uv.lock")
    from graphify.build import build_from_json
    from graphify.cluster import cluster, label_communities_by_hub

    data = extract()
    nodes, links = data["nodes"], data["edges"]
    topology = build_from_json(data, directed=True, dedup=False)
    require(set(topology) == {n["id"] for n in nodes}, "Unexpected Graphify node merge")
    require(len(topology.edges) == len(links), "Unexpected Graphify edge merge")
    groups = cluster(topology)
    labels = label_communities_by_hub(topology, groups)
    membership = {member: key for key, group in groups.items() for member in group}
    for node in nodes:
        number = membership[node["id"]]
        node.update(community=number, community_name=labels[number], degree=topology.degree(node["id"]))
    graph = dict(publicationSchemaVersion="1.0", directed=True, multigraph=False, graph={},
                 nodes=nodes, links=links)
    report = ["# Health CUI graph", "", "Generated by Graphify from the wiki and its navigation.",
              "Group names come from their most connected records. Check claims in the source register.", "",
              f"{len(nodes)} records and {len(links)} links in {len(groups)} groups.", "",
              "## Relationship counts", ""]
    counts = Counter(link["relation"] for link in links)
    report.extend(f"- {name.capitalize()} — {counts[name]}" for name in sorted(counts))
    for number, members in sorted(groups.items()):
        report.extend(["", f"## {labels[number]}", ""])
        report.extend(f"- `{key}`" for key in sorted(members))
    return {"graphify-out/graph.json": json.dumps(graph, indent=2, ensure_ascii=False) + "\n",
            "GRAPH_REPORT.md": "\n".join(report) + "\n"}


if __name__ == "__main__":
    require(sys.flags.isolated, "Use python -I -B scripts/graphify-update.py")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if graph outputs are missing or stale")
    options = parser.parse_args()
    for output, content in build().items():
        path = Path(output)
        require(not path.is_symlink() and not path.parent.is_symlink(), f"Invalid output: {path}")
        if options.check:
            require(path.read_text(encoding="utf-8") == content, f"Stale graph output: {path}")
        else:
            path.parent.mkdir(exist_ok=True)
            path.write_text(content, encoding="utf-8")
    print("Checked Health CUI graph" if options.check else "Generated Health CUI graph")
