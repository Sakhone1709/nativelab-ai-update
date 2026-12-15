/** Resolve missing leaves, including individual array items, from the English catalog. */
export function mergeCatalog<T>(fallback: T, translated: unknown): T {
  if (Array.isArray(fallback)) {
    const items = Array.isArray(translated) ? translated : [];
    return fallback.map((item, index) => mergeCatalog(item, items[index])) as T;
  }
  if (fallback !== null && typeof fallback === 'object') {
    const source = translated !== null && typeof translated === 'object'
      ? translated as Record<string, unknown> : {};
    return Object.fromEntries(Object.entries(fallback).map(([key, value]) =>
      [key, mergeCatalog(value, source[key])])) as T;
  }
  return (typeof translated === typeof fallback && translated !== '' ? translated : fallback) as T;
}
