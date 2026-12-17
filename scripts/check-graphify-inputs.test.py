"""Exercise the Markdown-only Graphify adapter without opening the real corpus."""
from contextlib import chdir
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
import unittest


extract = runpy.run_path(str(Path(__file__).with_name("graphify-update.py")))["extract"]


class GraphInputs(unittest.TestCase):
    def setUp(self):
        folder = self.enterContext(TemporaryDirectory())
        self.enterContext(chdir(folder))
        Path("wiki").mkdir()
        Path("wiki/sources.md").write_text(
            '# Sources\n\n| SRC-001 | <span id="src-001"></span>[One](index.md) | Test | 2026-12-17 |\n')
        Path("wiki/index.md").write_text(
            '# Test\n\n[SRC-001](sources.md#src-001)\n\n`[SRC-999](sources.md#src-999)`\n')
        Path("zensical.toml").write_text('[project]\nnav = [{"Read" = ["wiki/index.md"]}]\n')

    def test_extract_only_explicit_markdown(self):
        expected = extract()
        Path("wiki/ignore.F90").write_text("unsupported file")
        Path("raw").mkdir()
        Path("raw/guide.md").write_text("# Restricted material")
        self.assertEqual(expected, extract())
        self.assertEqual(sum(link["relation"] == "cites source" for link in expected["edges"]), 1)

    def test_reject_symlinks(self):
        Path("wiki/alias.md").symlink_to("sources.md")
        with self.assertRaisesRegex(ValueError, "symbolic link"):
            extract()

    def test_reject_wrong_source_fragment(self):
        Path("wiki/index.md").write_text("# Test\n\n[SRC-001](sources.md#src-002)\n")
        with self.assertRaisesRegex(ValueError, "Unknown citation"):
            extract()


if __name__ == "__main__":
    unittest.main()
