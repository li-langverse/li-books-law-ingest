/** Stub embedder — dev uses Ollama; CI uses deterministic hash vector */
export async function embedText(
  text: string,
  opts: { model?: string; ollamaHost?: string } = {}
): Promise<number[]> {
  const model = opts.model ?? process.env.BOOKS_EMBED_MODEL ?? "nomic-embed-text";
  if (process.env.BOOKS_LLM_DIRECT !== "1" && !process.env.OLLAMA_HOST) {
    return stubEmbed(text, 768);
  }
  const host = opts.ollamaHost ?? process.env.OLLAMA_HOST ?? "http://127.0.0.1:11434";
  try {
    const res = await fetch(`${host}/api/embeddings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, prompt: text }),
    });
    if (!res.ok) return stubEmbed(text, 768);
    const data = (await res.json()) as { embedding?: number[] };
    return data.embedding ?? stubEmbed(text, 768);
  } catch {
    return stubEmbed(text, 768);
  }
}

export function stubEmbed(text: string, dims: number): number[] {
  const out = new Array<number>(dims).fill(0);
  for (let i = 0; i < text.length; i++) {
    out[i % dims] = (out[i % dims] + text.charCodeAt(i)) % 997;
  }
  const norm = Math.sqrt(out.reduce((s, v) => s + v * v, 0)) || 1;
  return out.map((v) => v / norm);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}
