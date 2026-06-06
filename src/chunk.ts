/** Law corpus ingest — chunk by section boundaries (§) */
export function chunkBySection(
  body: string,
  sectionPrefix = "§"
): Array<{ sectionRef: string; heading: string | null; body: string }> {
  const parts = body.split(new RegExp(`(?=${sectionPrefix}\\d+)`, "m"));
  const chunks: Array<{ sectionRef: string; heading: string | null; body: string }> = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const match = trimmed.match(/^(§\d+[a-z]?)(?:\s+(.+?))?\n([\s\S]*)$/m);
    if (match) {
      chunks.push({
        sectionRef: match[1],
        heading: match[2]?.trim() ?? null,
        body: match[3]?.trim() || trimmed,
      });
    } else {
      chunks.push({ sectionRef: "preamble", heading: null, body: trimmed });
    }
  }
  return chunks;
}

/** Map law codes to tax domains for RAG filtering */
export function taxDomainsForLawCode(lawCode: string): string[] {
  const code = lawCode.toUpperCase();
  if (code.includes("USTG")) return ["freelance", "company"];
  if (code.includes("ESTG")) return ["freelance", "company", "income"];
  if (code.includes("KSTG") || code.includes("GEWSTG")) return ["company"];
  return ["freelance", "company"];
}
