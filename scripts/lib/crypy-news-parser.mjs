export function decodeXml(value = "") {
  return String(value)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => {
      const code = Number(n);
      return code <= 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function readTag(block, name) {
  const re = new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + name + ">", "i");
  const match = block.match(re);
  return match ? decodeXml(match[1]) : "";
}

export function parseRssItems(xml, source, limit = 30) {
  const input = String(xml || "");
  return [...input.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)]
    .slice(0, limit)
    .map(({1:block}) => {
      const title = readTag(block, "title");
      const link = readTag(block, "link") ||
        ((block.match(/<link\b[^>]*\bhref=["']([^"']+)["']/i) || [])[1] || "");
      const dateRaw = readTag(block, "pubDate") || readTag(block, "published") || readTag(block, "updated");
      const timestamp = dateRaw ? Date.parse(dateRaw) : NaN;
      const description = readTag(block, "description") || readTag(block, "summary") || "";
      if (!title || !/^https?:\/\//i.test(link)) return null;
      return {
        id: link,
        title,
        url: link,
        description: description.slice(0, 420),
        publishedAt: Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null,
        source: source.name,
        sourceId: source.id
      };
    })
    .filter(Boolean);
}
