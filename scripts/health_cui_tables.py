"""Preserve evidence table headers and expose each label in the compact layout."""

from markdown.extensions import Extension
from markdown.treeprocessors import Treeprocessor


class EvidenceTables(Treeprocessor):
    def run(self, root):
        for table in root.iter("table"):
            headings = table.findall("./thead/tr/th")
            labels = ["".join(h.itertext()).strip() for h in headings]
            if labels[:2] not in (["ID", "Authority"], ["Claim", "Support"], ["ID", "Gap"]):
                continue
            table.set("class", "cui-records")
            table.set("role", "table")
            for th in headings:
                th.set("scope", "col")
                th.set("role", "columnheader")
            for row in table.iter("tr"):
                row.set("role", "row")
                for td, label in zip(row.findall("td"), labels):
                    td.set("role", "cell")
                    td.set("data-label", label)


class LabelExtension(Extension):
    def extendMarkdown(self, md):
        md.treeprocessors.register(EvidenceTables(md), "health-cui-tables", 3)


def makeExtension(**kwargs):
    return LabelExtension(**kwargs)
