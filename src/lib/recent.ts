const KEY = "toolbox:recent";

export function getRecent(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function pushRecent(q: string) {
  const term = q.trim();
  if (!term) return;
  const next = [
    term,
    ...getRecent().filter((x) => x.toLowerCase() !== term.toLowerCase()),
  ].slice(0, 6);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
}

export function removeRecent(term: string) {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify(getRecent().filter((x) => x !== term)),
    );
  } catch {}
}

export function clearRecent() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}