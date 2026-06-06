#!/usr/bin/env node
import { ingestFixturesDir, defaultFixturesDir, searchChunks, ingestFixtureFile } from "./ingest.js";

async function main(argv: string[]): Promise<number> {
  const cmd = argv[0] ?? "help";
  if (cmd === "refresh" || cmd === "import") {
    const dir = argv[1] ?? defaultFixturesDir();
    const results = await ingestFixturesDir(dir);
    const total = results.reduce((n, r) => n + r.chunks.length, 0);
    console.log(`law-ingest ${cmd}: ${results.length} documents, ${total} chunks`);
    return 0;
  }
  if (cmd === "search") {
    const query = argv[1];
    const domain = argv[2];
    if (!query) {
      console.error("usage: law-ingest search <query> [tax_domain]");
      return 1;
    }
    const results = await ingestFixturesDir(defaultFixturesDir());
    const all = results.flatMap((r) => r.chunks);
    const hits = await searchChunks(all, query, domain);
    for (const h of hits.slice(0, 5)) {
      console.log(`${h.score.toFixed(4)}\t${h.chunk.sectionRef}\t${h.chunk.body.slice(0, 80)}…`);
    }
    return 0;
  }
  console.log(`law-ingest — WP-030 CLI

usage:
  law-ingest refresh [fixtures_dir]
  law-ingest import [fixtures_dir]
  law-ingest search <query> [tax_domain]
`);
  return 0;
}

main(process.argv.slice(2)).then((code) => process.exit(code));
