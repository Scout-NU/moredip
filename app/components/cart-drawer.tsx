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

export function CartButton({ className }: { className?: string }) {
  const { openCart } = useCart();
  return <button type="button" aria-haspopup="dialog" className={className} onClick={openCart}>Cart</button>;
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
    updateCart((current) => current.map((line) =>
      line.id === id ? { ...line, quantity: Math.max(1, line.quantity + delta) } : line,
    ));
  }

  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const checkoutUrl = shopifyDomain && items.length
    ? `https://${shopifyDomain}/cart/${items.map(({ id, quantity }) => `${id}:${quantity}`).join(",")}`
    : null;

  return (
    <CartContext value={{ addToCart, openCart, priceFor }}>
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
                          <button type="button" aria-label={`Decrease quantity for ${label}`} disabled={item.quantity === 1} onClick={() => changeQuantity(key, -1)}>−</button>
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
          
          {items.length > 0 && <FulfillmentFinder />}

          <footer className="cart-drawer-summary">
            <p className="cart-drawer-total" aria-live="polite"><span>Estimated Total</span><span>{formatPrice(total)}</span></p>
            <p>Taxes, discounts and shipping calculated at checkout</p>
            {checkoutUrl ? (
              <a className="cart-drawer-primary" href={checkoutUrl}>Check Out</a>
            ) : (
              <button type="button" className="cart-drawer-primary" disabled>Check Out</button>
            )}
            {items.length > 0 && !shopifyDomain && <p role="status">Checkout is currently unavailable.</p>}
          </footer>
        </div>
      </dialog>
    </CartContext>
  );
}
