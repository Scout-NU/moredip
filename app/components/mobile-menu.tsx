"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { CartButton } from "./cart-drawer";

const menuLinks = [
  { label: "HOME", href: "/" },
  { label: "SHOP", href: "/products" },
  { label: "WAITLIST", href: "/waitlist" },
  { label: "ABOUT US", href: "/about" },
];

const PINK = "#d62050";
const YELLOW = "#ffd208";

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // The overlay is rendered into <body>, which only exists in the browser
  useEffect(() => setMounted(true), []);

  // While open: close on Escape, stop the page behind from scrolling,
  // and move keyboard focus to the close button
  useEffect(() => {
    if (!open) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  const overlay = (
    <div
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      inert={!open}
      className={`fixed inset-0 z-[1100] flex flex-col transition-transform duration-300 ease-out motion-reduce:transition-none ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
      style={{
        backgroundColor: PINK,
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      {/* Top bar: X on the left, yellow logo centered, yellow cart on the right */}
      <div className="grid h-[75px] grid-cols-[1fr_auto_1fr] items-center px-[10px]">
        <button
          ref={closeButtonRef}
          type="button"
          aria-label="Close menu"
          onClick={close}
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center justify-self-start"
          style={{ color: YELLOW }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <line x1="5" y1="5" x2="19" y2="19" />
            <line x1="19" y1="5" x2="5" y2="19" />
          </svg>
        </button>

        <Link href="/" onClick={close} aria-label="MoreDip home">
          {/* The logo PNG used as a mask, filled with yellow */}
          <span
            aria-hidden="true"
            className="block h-[43px] w-[110px]"
            style={{
              backgroundColor: YELLOW,
              WebkitMaskImage: "url('/images/MOREDIPLogoColors-07.png')",
              maskImage: "url('/images/MOREDIPLogoColors-07.png')",
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              WebkitMaskPosition: "center",
              maskPosition: "center",
              WebkitMaskSize: "contain",
              maskSize: "contain",
            }}
          />
        </Link>

        {/* Clicking the cart closes the menu; the cart drawer then opens */}
        <div className="justify-self-end" style={{ color: YELLOW }} onClick={close}>
          <CartButton className="cursor-pointer" />
        </div>
      </div>

      {/* Menu links */}
      <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto px-8 pt-10">
        <ul className="space-y-6">
          {menuLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={close}
                className="group inline-flex items-center gap-3 font-[family-name:var(--font-barlow-condensed)] text-[44px] font-bold leading-none no-underline focus-visible:outline-2 focus-visible:outline-offset-4"
                style={{ color: YELLOW }}
              >
                {link.label}
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="-translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                >
                  <path d="m9 5 7 7-7 7" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );

  return (
    <>
      <button
        type="button"
        className="menu-toggle"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      {mounted && createPortal(overlay, document.body)}
    </>
  );
}