
"use client";

import Image from "next/image";
import { CartButton } from "./cart-drawer";
import { gallery } from "../data/gallery";

const primaryLinks = [
  "Home",
  "Products",
  "Waitlist",
  "About Us",
];

const primaryHrefs = [
  "/",
  "/products",
  "/waitlist",
  "/about",
];

const secondaryLinks = [
  "Wholesale",
  "Instagram",
  "TikTok",
];

const secondaryHrefs = [
  "/wholesale",
  "https://www.instagram.com/eatmoredip/",
  "https://www.tiktok.com/@eatmoredip"
];

export default function Footer() {
  return (
    <footer className="w-full min-w-0 bg-[#17a6de] px-6 py-12 text-black sm:px-10 lg:min-h-[500px] lg:px-[6.25%] lg:py-[108px]">
      {/*
        On mobile the four blocks stack in the order they're written:
        heading, email signup, links, socials.
        On desktop they form two columns: heading and links on the left,
        email signup and socials on the right.
      */}
      <div className="mx-auto grid w-full min-w-0 max-w-[1512px] grid-cols-1 gap-10 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-x-[155px] lg:gap-y-[38px]">

        {/* Heading */}
        <h2 className="text-[36px] font-bold leading-tight lg:col-start-1 lg:row-start-1 lg:text-[55px] lg:leading-[1.2]">
          Looking for More?
        </h2>

        {/* Email signup */}
        <form
          className="w-full min-w-0 max-w-[739px] lg:col-start-2 lg:row-start-1 lg:pt-[2px]"
          onSubmit={(event) => event.preventDefault()}
        >
          <label
            htmlFor="footer-email"
            className="mb-[18px] block text-[20px] font-bold uppercase leading-none"
          >
            Sign up for exclusive deals &amp; releases
          </label>

          <div className="flex min-w-0 flex-row gap-2 sm:gap-4">
            <input
              id="footer-email"
              name="email"
              type="email"
              placeholder="Email"
              className="h-[50px] w-full min-w-0 flex-1 bg-[#fff2df] px-4 text-[20px] font-normal text-black placeholder:text-[#7d7d7d] focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-[30px]"
            />

            <button
              type="submit"
              className="h-[50px] w-fit shrink-0 self-start bg-[#ffd208] px-5 text-[20px] font-normal whitespace-nowrap transition-[filter] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-8 sm:text-[30px]"
            >
              Subscribe
            </button>
          </div>
        </form>

        {/* Links */}
        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <div className="grid grid-cols-2 gap-x-8 sm:gap-x-16 lg:max-w-[560px] lg:gap-x-24">

            {/* Primary links */}
            <nav aria-label="Primary footer navigation">
              <ul className="space-y-2 lg:space-y-0">
                {primaryLinks.map((label, index) => (
                  <li key={label}>
                    <a
                      href={primaryHrefs[index]}
                      className="text-[20px] font-normal leading-[1.45] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-[30px]"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Secondary links */}
            <nav aria-label="Secondary footer navigation">
              <ul className="space-y-2 lg:space-y-0">
                <li>
                  <CartButton className="cursor-pointer text-[20px] font-normal leading-[1.45] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-[30px]">
                    Cart
                  </CartButton>
                </li>
                {secondaryLinks.map((label, index) => {
                  const href = secondaryHrefs[index];
                  const isExternal = href.startsWith("http");

                  return (
                    <li key={label}>
                      <a
                        href={href}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                        className="text-[20px] font-normal leading-[1.45] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-[30px]"
                      >
                        {label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>

        {/* Socials */}
        <div className="min-w-0 lg:col-start-2 lg:row-start-2">
          <p className="text-[20px] font-bold uppercase leading-none">
            Follow us on socials @eatmoredip
          </p>

          {/* Instagram photos: four in a row at every screen size */}
          <div className="mt-4 grid w-full max-w-[797px] grid-cols-4 gap-2 sm:mt-[27px] sm:gap-[18px]">
            {gallery.slice(0, 4).map((photo, index) => (
              <a
                key={photo.image}
                href="https://www.instagram.com/eatmoredip/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View photo ${index + 1} on Instagram`}
                className="relative aspect-[179/177.259] min-w-0 overflow-hidden border-2 border-white bg-[#FFF2DF] focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <Image
                  src={photo.image}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 200px, 25vw"
                  className="object-cover"
                  style={{ objectPosition: photo.focus }}
                />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
