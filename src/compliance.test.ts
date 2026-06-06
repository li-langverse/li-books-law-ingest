import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chunkBySection, taxDomainsForLawCode } from "./chunk.js";
import { parseLawFixture } from "./parse.js";
import { ingestFixtureFile, searchChunks, defaultFixturesDir } from "./ingest.js";

const __dir = dirname(fileURLToPath(import.meta.url));
const complianceDir = join(__dir, "..", "tests", "compliance");

describe("chunkBySection", () => {
  it("splits on section markers", () => {
    const chunks = chunkBySection("§19 Kleinunternehmer\nText A\n§20 Sonstiges\nText B");
    assert.ok(chunks.length >= 2);
    assert.equal(chunks[0].sectionRef, "§19");
  });
});

describe("taxDomainsForLawCode", () => {
  it("maps UStG to freelance and company", () => {
    assert.deepEqual(taxDomainsForLawCode("UStG"), ["freelance", "company"]);
  });
});

describe("compliance fixtures", () => {
  it("ingests UStG Kleinunternehmer fixture", async () => {
    const path = join(defaultFixturesDir(), "UStG-19.xml");
    const result = await ingestFixtureFile(path);
    assert.equal(result.lawCode, "UStG-19");
    assert.ok(result.chunks.some((c) => c.body.includes("Kleinunternehmer")));
  });

  it("maps categories to law citations", async () => {
    const map = JSON.parse(
      readFileSync(join(complianceDir, "category-law-map.json"), "utf8")
    ) as Array<{
      category_code: string;
      expected_law_code: string;
      expected_citation_contains: string;
    }>;

    for (const row of map) {
      const fixture = join(defaultFixturesDir(), `${row.expected_law_code}.xml`);
      const ingested = await ingestFixtureFile(fixture);
      const hits = await searchChunks(
        ingested.chunks,
        row.expected_citation_contains,
        "freelance"
      );
      assert.ok(
        hits[0]?.chunk.body.includes(row.expected_citation_contains),
        `missing citation for ${row.category_code}`
      );
    }
  });
});

describe("parseLawFixture", () => {
  it("extracts title from xml fixture", () => {
    const raw = readFileSync(join(defaultFixturesDir(), "EStG-4-5.xml"), "utf8");
    const doc = parseLawFixture(raw, "EStG-4-5");
    assert.match(doc.title, /Bewirtung/);
  });
});
