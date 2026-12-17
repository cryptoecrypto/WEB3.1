"""Retire apenas o nome antigo de textos públicos, deixando URLs e código intactos."""
from html.parser import HTMLParser
from pathlib import Path
import re
import sys

TERM = re.compile(r"\bmuse(?:chat)?\b", re.I)
ATTRIBUTE = re.compile(r"""(\s+)([^\s<>=/]+)(\s*=\s*)(?:"([^"]*)"|'([^']*)'|([^\s<>]+))""", re.S)
VISIBLE_ATTRS = {"title", "alt", "aria-label", "placeholder"}
NON_TEXT = {"script", "style", "code", "textarea", "pre"}

def clean(s):
    s = re.sub(r"\s*(?:[·–—]\s*)?\bestilo\s+muse\b", "", s, flags=re.I)
    s = re.sub(r"\b(?:chat[ -]+baby[ -]+muse|(?:baby[ -]+)?(?:chat[ -]+muse|muse[ -]*chat|baby[ -]+muse))\b", "BABY CHAT", s, flags=re.I)
    return TERM.sub("BABY", s)

class PublicText(HTMLParser):
    def __init__(self, page):
        super().__init__(convert_charrefs=False)
        self.offsets = [0, *(m.end() for m in re.finditer("\n", page))]
        self.skip = []
        self.edits = []
        self.feed(page)
        self.close()

    def edit(self, value, transformed):
        if value == transformed:
            return
        line, column = self.getpos()
        start = self.offsets[line-1] + column
        self.edits.append((start, start + len(value), transformed))

    def handle_data(self, value):
        if not self.skip and TERM.search(value):
            self.edit(value, clean(value))

    def handle_starttag(self, tag, attrs):
        if tag in NON_TEXT:
            self.skip.append(tag)
        if self.skip:
            return
        raw = self.get_starttag_text()
        if raw and TERM.search(raw):
            def adjusted(m):
                if m[2].lower() not in VISIBLE_ATTRS:
                    return m[0]
                if m[4] is not None:
                    return m[1]+m[2]+m[3]+'"'+clean(m[4])+'"'
                if m[5] is not None:
                    return m[1]+m[2]+m[3]+"'"+clean(m[5])+"'"
                return m[1]+m[2]+m[3]+clean(m[6])
            updated = ATTRIBUTE.sub(adjusted, raw)
            self.edit(raw, updated)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if self.skip and tag == self.skip[-1]:
            self.skip.pop()

def sanitize(page):
    if not TERM.search(page):
        return page, 0
    changes = PublicText(page).edits
    for start, end, value in reversed(changes):
        page = page[:start] + value + page[end:]
    return page, len(changes)

if __name__ == "__main__":
    root = Path(sys.argv[1])
    total = 0
    for path in root.rglob("*"):
        if not path.is_file() or path.is_symlink() or path.suffix.lower() not in {".html", ".htm"}:
            continue
        original = path.read_bytes()
        page, changed = sanitize(original.decode("utf-8", errors="surrogateescape"))
        if changed:
            path.write_bytes(page.encode("utf-8", errors="surrogateescape"))
            print(path.relative_to(root), changed)
            total += changed
    print("Textos públicos ajustados:", total)
