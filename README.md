# li-books-law-ingest

Law corpus fetch, chunk, embed, and refresh for li-books RAG.

## Role

- CLI: `law-ingest refresh` / import from Bundestag, gesetze-im-internet, BMF Schreiben
- Chunk + embed to lidb/pgvector
- k8s CronJob: refresh every 6 months (≥2×/year)
- Compliance fixtures in `tests/compliance/`

## Dev

```bash
npm install
npm test
```

## Law scope v1

UStG, EStG, EÜR, KStG intro, GewStG intro, Kleinunternehmer §19 UStG, Bewirtung §4(5) EStG, AfA overview.
