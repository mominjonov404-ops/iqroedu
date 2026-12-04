import "server-only";

const APPROVED_CHAT_COMPLETION_HOSTS = new Set([
  "api.openai.com",
  "api.groq.com",
  "api.mistral.ai",
  "api.deepseek.com",
  "openrouter.ai",
  "api.together.xyz",
  "api.perplexity.ai",
  "api.x.ai",
  "api.cerebras.ai",
  "api.fireworks.ai",
  "api.sambanova.ai",
  "api.nebius.ai",
  "api.novita.ai",
]);

export function validateProviderBaseUrl(value: string | null): string | null {
  if (value === null) return null;
  let url: URL;
  try { url = new URL(value); }
  catch { throw new Error("Noto‘g‘ri API Base URL."); }
  if (url.protocol !== "https:" || !APPROVED_CHAT_COMPLETION_HOSTS.has(url.hostname.toLowerCase())) {
    throw new Error("Faqat ruxsat etilgan OpenAI-compatible HTTPS provider hostlariga ulanish mumkin.");
  }
  if ((url.port && url.port !== "443") || url.username || url.password || url.search || url.hash) {
    throw new Error("Base URL’da faqat HTTPS 443-port, yo‘l prefiksi va host ruxsat etiladi.");
  }
  url.pathname = url.pathname.replace(/\/+$/, "");
  return url.toString().replace(/\/$/, "");
}

export function resolveProviderBaseUrl(value: string | null): string {
  return validateProviderBaseUrl(value) ?? "https://api.openai.com/v1";
}
