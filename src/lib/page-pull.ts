/** Shared top-overscroll amount (0–1) between ElasticPage and ScatterWorks. */

let pull = 0;
const listeners = new Set<() => void>();

export function getPagePull(): number {
  return pull;
}

export function setPagePull(next: number): void {
  const value = Math.min(1, Math.max(0, next));
  // Always notify — ElasticPage may re-apply the same pull while holding.
  const changed = value !== pull;
  pull = value;
  if (changed) {
    listeners.forEach((listener) => listener());
  }
}

export function subscribePagePull(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
