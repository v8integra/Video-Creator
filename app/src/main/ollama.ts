// The local model, through Ollama's HTTP API (never the ollama CLI, which can start the app and
// trigger an update). JSON output is constrained with a schema.
import { loadSettings } from './settings';

const OLLAMA = process.env.OLLAMA_HOST?.replace(/\/$/, '') ?? 'http://127.0.0.1:11434';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  /** Base64 images, for vision. */
  images?: string[];
}

export async function ollamaUp(): Promise<boolean> {
  try {
    const r = await fetch(`${OLLAMA}/api/version`, { signal: AbortSignal.timeout(2000) });
    return r.ok;
  } catch {
    return false;
  }
}

/** One chat call. With `schema`, the reply is parsed JSON matching it. */
export async function chat<T = string>(messages: ChatMessage[], opts: { schema?: object; signal?: AbortSignal; numCtx?: number; temperature?: number; seed?: number; model?: string } = {}): Promise<T> {
  if (!(await ollamaUp())) throw new Error(`Ollama isn't running at ${OLLAMA}. Start it, or switch this to Claude in Settings.`);
  const model = opts.model ?? loadSettings().ollamaModel;
  const res = await fetch(`${OLLAMA}/api/chat`, {
    method: 'POST',
    signal: opts.signal,
    body: JSON.stringify({
      model,
      messages,
      stream: false,
      think: false,
      ...(opts.schema ? { format: opts.schema } : {}),
      options: { temperature: opts.temperature ?? 0.2, num_ctx: opts.numCtx ?? 16384, ...(opts.seed !== undefined ? { seed: opts.seed } : {}) },
    }),
  });
  const body = (await res.json().catch(() => ({}))) as { message?: { content?: string }; error?: string };
  if (!res.ok || body.error) throw new Error(`Ollama (${model}): ${body.error ?? res.statusText}`);
  const text = body.message?.content ?? '';
  if (!opts.schema) return text as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(`Ollama (${model}) returned text that isn't the requested JSON: ${text.slice(0, 200)}`);
  }
}
