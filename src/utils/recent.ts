const KEY = 'recently-viewed';

export function getRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function saveRecent(slug: string) {
  try {
    const next = [slug, ...getRecent().filter((s) => s !== slug)].slice(0, 4);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage blocked: skip
  }
}
