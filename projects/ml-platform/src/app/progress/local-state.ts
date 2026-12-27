/** Browser-only, best-effort persistence. Storage can fail on either read or write. */
export function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : {};
}

export function readLocal(key: string, storage?: Pick<Storage, 'getItem'>): unknown {
  try {
    const source = storage ?? (typeof window === 'undefined' ? undefined : window.localStorage);
    const raw = source?.getItem(key);
    return raw == null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function writeLocal(key: string, value: unknown, storage?: Pick<Storage, 'setItem'>): boolean {
  try {
    const destination = storage ?? (typeof window === 'undefined' ? undefined : window.localStorage);
    if (!destination) return false;
    destination.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Use catalogue order and membership, never trust counts or unknown IDs from storage. */
export function knownIds(value: unknown, allowed: readonly string[]): string[] {
  return Array.isArray(value) ? allowed.filter(id => value.includes(id)) : [];
}
