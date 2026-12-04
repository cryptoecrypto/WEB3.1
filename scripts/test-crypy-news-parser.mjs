import test from "node:test";
import assert from "node:assert/strict";
import { decodeXml, parseRssItems } from "./lib/crypy-news-parser.mjs";

test("decodifica CDATA e entidades XML", () => {
  assert.equal(decodeXml("<![CDATA[Bitcoin &amp; blockchain]]>"), "Bitcoin & blockchain");
});

test("extrai notícias RSS, datas e URLs HTTPS", () => {
  const xml = `<?xml version="1.0"?><rss><channel>
    <item><title>Bitcoin &amp; mercado</title><link>https://example.com/a</link>
    <pubDate>Fri, 04 Dec 2026 12:00:00 GMT</pubDate><description><![CDATA[Resumo <b>curto</b>]]></description></item>
    <item><title>Link inseguro</title><link>javascript:alert(1)</link></item>
  </channel></rss>`;
  const items = parseRssItems(xml, {id:"fixture",name:"Fixture"});
  assert.equal(items.length, 1);
  assert.equal(items[0].title, "Bitcoin & mercado");
  assert.equal(items[0].url, "https://example.com/a");
  assert.equal(items[0].sourceId, "fixture");
  assert.equal(items[0].description, "Resumo curto");
  assert.equal(Number.isNaN(Date.parse(items[0].publishedAt)), false);
});

test("limita quantidade de itens e ignora item sem título", () => {
  const xml = `<rss><item><title>A</title><link>https://e.test/a</link></item>
  <item><link>https://e.test/b</link></item>
  <item><title>C</title><link>https://e.test/c</link></item></rss>`;
  assert.equal(parseRssItems(xml,{id:"x",name:"X"},1).length,1);
});
