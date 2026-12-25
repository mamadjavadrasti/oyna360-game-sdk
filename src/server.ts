/** Server-only game presence. Never pass the game credential to a browser. */
export interface CompanionAccount {
  slot: number;
  userId: string;
  displayName: string;
  presetKey?: string;
  kind: "COMPANION";
}

export function companionPresence(options: { apiBase: string; slug: string; key: string }) {
  const { apiBase, slug, key } = options;
  const url = new URL(apiBase.replace(/\/$/, "") + "/presence/" + encodeURIComponent(slug) + "/companions");
  const local = url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if ((!local && url.protocol !== "https:") || key.length < 32 || !/^[a-z0-9-]{1,60}$/.test(slug))
    throw new Error("Invalid game authority settings");

  return async (slots: number[]): Promise<CompanionAccount[]> => {
    const response = await fetch(url, {
      method: "PUT",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
      headers: { authorization: "Bearer " + key, "content-type": "application/json" },
      body: JSON.stringify({ slots }),
    });
    if (!response.ok) throw new Error("Companion presence HTTP " + response.status);
    const { accounts } = await response.json() as { accounts: CompanionAccount[] };
    if (!Array.isArray(accounts) || accounts.length !== slots.length ||
        new Set(accounts.map(a=>a.slot)).size !== slots.length ||
        accounts.some(a=>a.kind !== "COMPANION" || !a.userId || !slots.includes(a.slot)))
      throw new Error("Invalid companion roster");
    return accounts;
  };
}
