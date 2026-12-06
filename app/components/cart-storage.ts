export type CartLine = { id: string; quantity: number };

const storageKey = "moredip-cart-v1";
const changeEvent = "moredip-cart-change";
const emptyCart = "[]";
let memoryCart = emptyCart;
let storageWriteFailed = false;

export function readCart() {
  if (storageWriteFailed) return memoryCart;
  try {
    return window.localStorage.getItem(storageKey) ?? emptyCart;
  } catch {
    return memoryCart;
  }
}

export function readServerCart() {
  return emptyCart;
}

export function subscribeToCart(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function parseCart(value: string, knownIds: ReadonlySet<string>): CartLine[] {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    const lines = new Map<string, CartLine>();
    for (const line of parsed) {
      if (typeof line?.id !== "string" || !knownIds.has(line.id) ||
        !Number.isSafeInteger(line.quantity) || line.quantity < 1) continue;
      lines.set(line.id, { id: line.id, quantity: line.quantity });
    }
    return [...lines.values()];
  } catch {
    return [];
  }
}

export function writeCart(lines: CartLine[]) {
  memoryCart = JSON.stringify(lines);
  try {
    window.localStorage.setItem(storageKey, memoryCart);
    storageWriteFailed = false;
  } catch {
    storageWriteFailed = true;
  }
  window.dispatchEvent(new Event(changeEvent));
}
