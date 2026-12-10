"use client";

import Image from "next/image";
import "./cart-drawer.css";
import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { ShopifyVariant } from "../products/products";
import { parseCart, readCart, readServerCart, subscribeToCart, writeCart, type CartLine } from "./cart-storage";
import FulfillmentFinder from "../map/fulfillment-finder";

type CartProduct = ShopifyVariant & { name: string; image: string };

const CartContext = createContext<{
  addToCart: (id: string) => void;
  openCart: () => void;
  itemCount: number;
  priceFor: (variant: ShopifyVariant) => number;
} | null>(null);

const priceRefreshInterval = 5 * 60 * 1000;

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const formatPrice = (cents: number) => currency.format(cents / 100);

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("Cart controls must be rendered inside CartProvider.");
  return cart;
}

export function CartButton({
  className,
  children,
  showCount = false,
}: {
  className?: string;
  children?: ReactNode;
  showCount?: boolean;
}) {
  const { openCart, itemCount } = useCart();

  // Text version (used in the footer)
  if (children) {
    return (
      <button type="button" aria-haspopup="dialog" className={className} onClick={openCart}>
        {children}
      </button>
    );
  }

  const count = showCount && itemCount > 0 ? itemCount : 0;

  // Icon version (used in the header), with an item count badge
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}
      className={`cart-button inline-flex h-11 w-11 items-center justify-center ${className ?? ""}`}
      onClick={openCart}
    >
      <svg width="28" height="27" viewBox="0 0 31 30" fill="none" aria-hidden="true">
        <path
          d="M1.75 1.75H6.65909L9.94818 18.3281C10.0604 18.8981 10.3678 19.4101 10.8165 19.7746C11.2653 20.139 11.8268 20.3326 12.4027 20.3214H24.3318C24.9078 20.3326 25.4693 20.139 25.918 19.7746C26.3667 19.4101 26.6741 18.8981 26.7864 18.3281L28.75 7.94048H7.88636M12.7955 26.5119C12.7955 27.1957 12.246 27.75 11.5682 27.75C10.8904 27.75 10.3409 27.1957 10.3409 26.5119C10.3409 25.8281 10.8904 25.2738 11.5682 25.2738C12.246 25.2738 12.7955 25.8281 12.7955 26.5119ZM26.2955 26.5119C26.2955 27.1957 25.746 27.75 25.0682 27.75C24.3904 27.75 23.8409 27.1957 23.8409 26.5119C23.8409 25.8281 24.3904 25.2738 25.0682 25.2738C25.746 25.2738 26.2955 25.8281 26.2955 26.5119Z"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {count > 0 && (
        <span className="cart-count" aria-hidden="true">{count > 99 ? "99+" : count}</span>
      )}
    </button>
  );
}

export function ProductCardPrice({ variant }: { variant: ShopifyVariant }) {
  const { priceFor } = useCart();
  return <p className="product-price">{formatPrice(priceFor(variant))}</p>;
}

export function CartProvider({ children, shopifyDomain, products }: {
  children: ReactNode;
  shopifyDomain: string | null;
  products: CartProduct[];
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [prices, setPrices] = useState<Record<string, number>>({});
  // Whether the shopper's ZIP passed the Boston check (see BOSTON ZIP CODE CHECK below)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- used once the ZIP check is turned back on
  const [zipEligible, setZipEligible] = useState(false);
  const catalog = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);
  const knownIds = useMemo(() => new Set(catalog.keys()), [catalog]);
  const storedCart = useSyncExternalStore(subscribeToCart, readCart, readServerCart);

  useEffect(() => {
    if (!shopifyDomain) return;
    const controller = new AbortController();

    async function refreshPrices() {
      try {
        const response = await fetch("/api/catalog-prices", { cache: "no-store", signal: controller.signal });
        if (!response.ok) return;
        const latest = await response.json() as Record<string, number>;
        if (!controller.signal.aborted) setPrices((current) => ({ ...current, ...latest }));
      } catch {
        // Keep the most recent prices available when Shopify cannot be reached.
      }
    }

    void refreshPrices();
    const timer = window.setInterval(refreshPrices, priceRefreshInterval);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [shopifyDomain]);

  function priceFor(variant: ShopifyVariant) {
    return prices[variant.id] ?? variant.unitPrice;
  }

  const items = parseCart(storedCart, knownIds).flatMap(({ id, quantity }) => {
    const product = catalog.get(id);
    return product ? [{ ...product, quantity, unitPrice: priceFor(product) }] : [];
  });

  function updateCart(update: (current: CartLine[]) => CartLine[]) {
    writeCart(update(parseCart(readCart(), knownIds)));
  }

  function openCart() {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }

  function addToCart(id: string) {
    if (!knownIds.has(id)) return;
    updateCart((current) => current.some((line) => line.id === id)
      ? current.map((line) => line.id === id ? { ...line, quantity: line.quantity + 1 } : line)
      : [...current, { id, quantity: 1 }],
    );
    openCart();
  }

  function changeQuantity(id: string, delta: number) {
    // Going below 1 removes the item from the cart entirely
    updateCart((current) => current
      .map((line) => line.id === id ? { ...line, quantity: line.quantity + delta } : line)
      .filter((line) => line.quantity > 0),
    );
  }

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  /* ---------- BOSTON ZIP CODE CHECK (turned off for now) ----------
     To only allow checkout once the shopper has entered a ZIP code in the
     Boston delivery area, uncomment the line below and delete the
     "const zipCheckPassed = true;" line under it. Then also uncomment the
     "Enter a ZIP code..." message further down in this file. */
  // const zipCheckPassed = zipEligible;
  const zipCheckPassed = true;

  const checkoutUrl = shopifyDomain && items.length && zipCheckPassed
    ? `https://${shopifyDomain}/cart/${items.map(({ id, quantity }) => `${id}:${quantity}`).join(",")}`
    : null;

  return (
    <CartContext value={{ addToCart, openCart, itemCount, priceFor }}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="cart-drawer-title"
        className="cart-drawer-dialog"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="cart-drawer-panel">
          <header className="cart-drawer-header">
            <h2 id="cart-drawer-title">Your Cart</h2>
            <button type="button" className="cart-drawer-icon-button" aria-label="Close cart" onClick={() => dialogRef.current?.close()}>
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m3 3 18 18M21 3 3 21" />
              </svg>
            </button>
          </header>

          <div className="cart-drawer-columns"><span>Product</span><span>Total</span></div>
          {items.length === 0 ? (
            <p className="cart-drawer-empty">Your cart is empty.</p>
          ) : (
            <ul className="cart-drawer-items">
              {items.map((item) => {
                const key = item.id;
                const label = `${item.name}, ${item.option}`;
                return (
                  <li className="cart-drawer-item" key={key}>
                    <div className="cart-drawer-photo">
                      <Image src={item.image} alt="" fill sizes="(max-width: 480px) 28vw, 164px" className="object-contain" />
                    </div>
                    <div className="cart-drawer-details">
                      <h3>{item.name}</h3>
                      <p>{formatPrice(item.unitPrice)}</p>
                      <p>Style: {item.option}</p>
                      <div className="cart-drawer-actions">
                        <div className="cart-drawer-quantity">
                          <button type="button" aria-label={item.quantity === 1 ? `Remove ${label}` : `Decrease quantity for ${label}`} onClick={() => changeQuantity(key, -1)}>−</button>
                          <span aria-label={`Quantity: ${item.quantity}`}>{item.quantity}</span>
                          <button type="button" aria-label={`Increase quantity for ${label}`} onClick={() => changeQuantity(key, 1)}>+</button>
                        </div>
                        <button type="button" className="cart-drawer-icon-button" aria-label={`Remove ${label}`} onClick={() => updateCart((current) => current.filter((line) => line.id !== key))}>
                          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18M9 6V4h6v2M5 6v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <p className="cart-drawer-line-total">{formatPrice(item.unitPrice * item.quantity)}</p>
                  </li>
                );
              })}
            </ul>
          )}
          
          {items.length > 0 && <FulfillmentFinder onCheckoutEligibleChange={setZipEligible} />}

          <footer className="cart-drawer-summary">
            <p className="cart-drawer-total" aria-live="polite"><span>Estimated Total</span><span>{formatPrice(total)}</span></p>
            <p>Taxes, discounts and shipping calculated at checkout</p>
            {checkoutUrl ? (
              <a className="cart-drawer-primary" href={checkoutUrl}>Check Out</a>
            ) : (
              <button type="button" className="cart-drawer-primary" disabled>Check Out</button>
            )}
            {/* BOSTON ZIP CODE CHECK: uncomment along with zipCheckPassed above */}
            {/* {items.length > 0 && !zipCheckPassed && <p role="status">Enter a ZIP code in our Boston delivery area to check out.</p>} */}
            {items.length > 0 && zipCheckPassed && !shopifyDomain && <p role="status">Checkout is currently unavailable.</p>}
          </footer>
        </div>
      </dialog>
    </CartContext>
  );
}
