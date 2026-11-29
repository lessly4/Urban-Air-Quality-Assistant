import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildNewsQueries,
  classifyNewsCategory,
  fetchGlobalAndLocalNews,
  filterNewsByCategory,
  parseRssFeedXml,
  sanitizeArticleUrl,
} from "../src/services/newsService";
import { NewsArticle } from "../src/types/airQuality";

describe("sanitizeArticleUrl", () => {
  it("allows valid https and http article URLs", () => {
    assert.equal(
      sanitizeArticleUrl("https://example.org/air-quality/report?id=42"),
      "https://example.org/air-quality/report?id=42"
    );
    assert.equal(
      sanitizeArticleUrl("http://news.example.com/smog-alert"),
      "http://news.example.com/smog-alert"
    );
  });

  it("rejects dangerous non-HTTP protocols and malformed URLs", () => {
    assert.equal(sanitizeArticleUrl("javascript:alert(1)"), null);
    assert.equal(sanitizeArticleUrl("data:text/html,<script>alert(1)</script>"), null);
    assert.equal(sanitizeArticleUrl("vbscript:msgbox('xss')"), null);
    assert.equal(sanitizeArticleUrl("file:///etc/passwd"), null);
    assert.equal(sanitizeArticleUrl("/relative/path"), null);
    assert.equal(sanitizeArticleUrl(""), null);
  });
});

describe("buildNewsQueries", () => {
  it("constructs both global and city-scoped queries when city and country are supplied", () => {
    const queries = buildNewsQueries("Jaipur", "India");
    assert.equal(queries.activeCity, "Jaipur");
    assert.ok(queries.localQuery.includes('"Jaipur"'));
    assert.ok(queries.localQuery.includes("air quality"));
    assert.ok(queries.localRssQuery.includes("Jaipur India"));
    assert.ok(queries.globalQuery.includes("PM2.5"));
  });

  it("returns empty local queries when no city is provided", () => {
    const queries = buildNewsQueries("   ", undefined);
    assert.equal(queries.activeCity, "");
    assert.equal(queries.localQuery, "");
    assert.equal(queries.localRssQuery, "");
    assert.ok(queries.globalQuery.length > 0);
  });
});

describe("classifyNewsCategory & filterNewsByCategory", () => {
  it("categorizes headlines across Health, Policy, AQI, and Pollution", () => {
    assert.equal(
      classifyNewsCategory("Hospital admissions rise for childhood asthma during winter smog", ""),
      "Health"
    );
    assert.equal(
      classifyNewsCategory("City passes clean air regulation banning open trash burning", ""),
      "Policy"
    );
    assert.equal(
      classifyNewsCategory("PM2.5 levels push regional AQI into Very Unhealthy range", ""),
      "AQI"
    );
    assert.equal(
      classifyNewsCategory("Winter haze settles over metropolitan valley overnight", ""),
      "Pollution"
    );
  });

  it("filters article collections cleanly by category", () => {
    const sample: NewsArticle[] = [
      {
        id: "1",
        title: "AQI hits 240",
        description: "PM2.5 advisory",
        url: "https://example.com/1",
        imageUrl: null,
        source: "Metro Daily",
        publishedAt: "2026-11-28T00:00:00.000Z",
        category: "AQI",
      },
      {
        id: "2",
        title: "New transit subsidy",
        description: "Clean air policy",
        url: "https://example.com/2",
        imageUrl: null,
        source: "Policy Wire",
        publishedAt: "2026-11-28T01:00:00.000Z",
        category: "Policy",
      },
    ];

    assert.equal(filterNewsByCategory(sample, "all").length, 2);
    assert.deepEqual(
      filterNewsByCategory(sample, "AQI").map((a) => a.id),
      ["1"]
    );
    assert.deepEqual(
      filterNewsByCategory(sample, "Health"),
      []
    );
  });
});

describe("parseRssFeedXml & keyless RSS fallback", () => {
  it("parses valid RSS items while dropping unsafe javascript: links", () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0"><channel>
        <item>
          <title>Jaipur AQI spikes amid winter thermal inversion - Civic Herald</title>
          <link>https://civicherald.example.org/jaipur-aqi</link>
          <pubDate>Fri, 27 Nov 2026 08:00:00 GMT</pubDate>
          <source>Civic Herald</source>
          <description><![CDATA[<p>Fine PM2.5 rose sharply overnight &amp; schools delayed morning outdoor assemblies.</p>]]></description>
        </item>
        <item>
          <title>Malicious link item</title>
          <link>javascript:alert('xss')</link>
          <pubDate>Fri, 27 Nov 2026 09:00:00 GMT</pubDate>
          <description>Should be sanitized away</description>
        </item>
      </channel></rss>`;

    const parsed = parseRssFeedXml(xml, "local");
    assert.equal(parsed.length, 1);
    assert.equal(parsed[0].title, "Jaipur AQI spikes amid winter thermal inversion");
    assert.equal(parsed[0].source, "Civic Herald");
    assert.equal(parsed[0].url, "https://civicherald.example.org/jaipur-aqi");
    assert.equal(parsed[0].category, "AQI");
    assert.ok(!parsed[0].description.includes("<p>"));
  });

  it("falls back cleanly to separated localNews and globalNews RSS feeds when no API key is configured", async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      const isLocal = url.includes("Jaipur");

      const body = isLocal
        ? `<rss><channel><item>
             <title>Jaipur air quality action plan activated - Rajasthan Desk</title>
             <link>https://news.example.in/jaipur-clean-air</link>
             <pubDate>Sat, 28 Nov 2026 06:00:00 GMT</pubDate>
             <source>Rajasthan Desk</source>
             <description>Municipal sprinklers deployed to curb dust emissions.</description>
           </item></channel></rss>`
        : `<rss><channel><item>
             <title>WHO highlights global respiratory benefits of clean cookstoves - World Health</title>
             <link>https://news.example.org/who-cookstoves</link>
             <pubDate>Sat, 28 Nov 2026 07:00:00 GMT</pubDate>
             <source>World Health</source>
             <description>Electric induction programs lower household asthma risk.</description>
           </item></channel></rss>`;

      return new Response(body, { status: 200 });
    };

    const result = await fetchGlobalAndLocalNews({
      city: "Jaipur",
      country: "India",
      fetchFn: mockFetch,
    });

    assert.equal(result.source, "rss_fallback");
    assert.equal(result.locationName, "Jaipur");
    assert.equal(result.localNews.length, 1);
    assert.equal(result.globalNews.length, 1);
    assert.equal(result.localNews[0].source, "Rajasthan Desk");
    assert.equal(result.globalNews[0].category, "Health");
  });

  it("handles failing local RSS fetch gracefully without crashing global news", async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("UnknownCity")) {
        return new Response("Upstream error", { status: 503 });
      }
      return new Response(
        `<rss><channel><item>
           <title>Global urban smog update - Environment Wire</title>
           <link>https://env.example.org/update</link>
           <pubDate>Sat, 28 Nov 2026 05:00:00 GMT</pubDate>
           <source>Environment Wire</source>
           <description>Winter inversion patterns tracked worldwide.</description>
         </item></channel></rss>`,
        { status: 200 }
      );
    };

    const result = await fetchGlobalAndLocalNews({
      city: "UnknownCity",
      fetchFn: mockFetch,
    });

    assert.equal(result.localNews.length, 0);
    assert.equal(result.globalNews.length, 1);
  });
});
