import { createHash } from "node:crypto";

export function contentHash(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

export type ParsedLawDocument = {
  externalId: string;
  title: string;
  lawCode: string;
  body: string;
};

/** Minimal HTML/XML text extractor for fixture imports */
export function parseLawFixture(raw: string, lawCode: string): ParsedLawDocument {
  const titleMatch = raw.match(/<title>([^<]+)<\/title>/i);
  const bodyMatch = raw.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  const body = bodyMatch ? stripTags(bodyMatch[1]) : raw;
  return {
    externalId: `${lawCode}-fixture`,
    title: titleMatch?.[1]?.trim() ?? lawCode,
    lawCode,
    body: body.trim(),
  };
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
