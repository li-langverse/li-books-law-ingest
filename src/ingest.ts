import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chunkBySection, taxDomainsForLawCode } from "./chunk.js";
import { contentHash, parseLawFixture } from "./parse.js";
import { embedText, cosineSimilarity } from "./embed.js";

export type LawChunkRecord = {
  sectionRef: string;
  heading: string | null;
  body: string;
  taxDomains: string[];
  contentHash: string;
  embedding: number[];
};

export type IngestResult = {
  lawCode: string;
  chunks: LawChunkRecord[];
};

export async function ingestFixtureFile(path: string): Promise<IngestResult> {
  const raw = readFileSync(path, "utf8");
  const lawCode = path.match(/([A-Za-z0-9_-]+)\.(xml|html|txt)$/)?.[1] ?? "UNKNOWN";
  const doc = parseLawFixture(raw, lawCode);
  const sections = chunkBySection(doc.body);
  const domains = taxDomainsForLawCode(doc.lawCode);
  const chunks: LawChunkRecord[] = [];
  for (const s of sections) {
    const body = s.body;
    const embedding = await embedText(`${s.sectionRef} ${s.heading ?? ""} ${body}`);
    chunks.push({
      sectionRef: s.sectionRef,
      heading: s.heading,
      body,
      taxDomains: domains,
      contentHash: contentHash(body),
      embedding,
    });
  }
  return { lawCode: doc.lawCode, chunks };
}

export async function searchChunks(
  chunks: LawChunkRecord[],
  query: string,
  taxDomain?: string
): Promise<Array<{ chunk: LawChunkRecord; score: number }>> {
  const qEmb = await embedText(query);
  const filtered = taxDomain
    ? chunks.filter((c) => c.taxDomains.includes(taxDomain))
    : chunks;
  return filtered
    .map((chunk) => ({ chunk, score: cosineSimilarity(qEmb, chunk.embedding) }))
    .sort((a, b) => b.score - a.score);
}

export async function ingestFixturesDir(dir: string): Promise<IngestResult[]> {
  const files = readdirSync(dir).filter((f) => /\.(xml|html|txt)$/i.test(f));
  const results: IngestResult[] = [];
  for (const f of files) {
    results.push(await ingestFixtureFile(join(dir, f)));
  }
  return results;
}

const __dir = dirname(fileURLToPath(import.meta.url));

export function defaultFixturesDir(): string {
  return join(__dir, "..", "tests", "compliance", "fixtures");
}
