const STORAGE_KEY = 'jalsa_used_words_v1';

type UsedWordsStore = Record<string, string[]>;

function readStore(): UsedWordsStore {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as UsedWordsStore;
  } catch {
    return {};
  }
}

function writeStore(store: UsedWordsStore): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

export function markWordUsed(bucketKey: string, id: string): void {
  if (!bucketKey || !id) return;
  const store = readStore();
  const list = Array.isArray(store[bucketKey]) ? store[bucketKey] : [];
  if (!list.includes(id)) {
    store[bucketKey] = [...list, id];
    writeStore(store);
  }
}

export function pickUnusedItem<T>(
  items: T[],
  bucketKey: string,
  getId: (item: T) => string
): T {
  if (items.length === 0) {
    throw new Error('Cannot pick from an empty word pool');
  }
  const store = readStore();
  const usedSet = new Set(Array.isArray(store[bucketKey]) ? store[bucketKey] : []);
  let candidates = items.filter((item) => !usedSet.has(getId(item)));

  if (candidates.length === 0) {
    // Every item in this bucket has been played — reset just this bucket cleanly
    usedSet.clear();
    store[bucketKey] = [];
    candidates = items;
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  const chosenId = getId(chosen);
  store[bucketKey] = [...Array.from(usedSet), chosenId];
  writeStore(store);
  return chosen;
}

export function pickUnusedIndex<T>(
  items: T[],
  bucketKey: string,
  getId: (item: T) => string,
  excludeIndex?: number
): number {
  if (items.length === 0) return 0;
  if (items.length === 1) {
    markWordUsed(bucketKey, getId(items[0]));
    return 0;
  }

  const store = readStore();
  const usedSet = new Set(Array.isArray(store[bucketKey]) ? store[bucketKey] : []);

  let candidateIndices: number[] = [];
  for (let i = 0; i < items.length; i++) {
    if (i === excludeIndex) continue;
    if (!usedSet.has(getId(items[i]))) {
      candidateIndices.push(i);
    }
  }

  if (candidateIndices.length === 0) {
    // Reset bucket cleanly once exhausted while still avoiding immediate repeat
    usedSet.clear();
    store[bucketKey] = [];
    for (let i = 0; i < items.length; i++) {
      if (i !== excludeIndex) candidateIndices.push(i);
    }
  }

  const chosenIdx = candidateIndices[Math.floor(Math.random() * candidateIndices.length)];
  store[bucketKey] = [...Array.from(usedSet), getId(items[chosenIdx])];
  writeStore(store);
  return chosenIdx;
}

export function getTotalUsedWordsCount(): number {
  const store = readStore();
  return Object.values(store).reduce(
    (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
    0
  );
}

export function clearUsedWords(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
