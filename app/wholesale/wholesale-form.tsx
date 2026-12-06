"use client";

import type { SubmitEvent } from "react";

const focusClass = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground";
const fieldClass = `block w-full min-w-0 rounded-none border-2 border-[#f71953] bg-transparent px-5 text-[26px] leading-[1.2] text-foreground placeholder:text-[#eb1750] placeholder:opacity-100 sm:px-6 sm:text-[28px] ${focusClass}`;
const recipient = "hello@eatmoredip.com";
const subject = "MoreDip wholesale inquiry";
const inputClass = `${fieldClass} h-[66px]`;

export default function WholesaleForm() {
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = [
      `Company name: ${data.get("companyName")}`,
      `Full name: ${data.get("fullName")}`,
      `Email: ${data.get("email")}`,
      `Instagram or website: ${data.get("url")}`,
      "",
      String(data.get("message") ?? "").replace(/\r?\n/g, "\r\n"),
    ].join("\r\n");

    const draftUrl = `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(recipient)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(draftUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <form method="post" onSubmit={submit} aria-label="Wholesale inquiry" className="min-w-0">
      <fieldset className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
        <legend className="sr-only">Wholesale inquiry details</legend>
        <label htmlFor="wholesale-company" className="sr-only">Company name (required)</label>
        <input id="wholesale-company" name="companyName" autoComplete="organization" placeholder="Company name*" required maxLength={150} className={inputClass} />

        <label htmlFor="wholesale-name" className="sr-only">Full name (required)</label>
        <input id="wholesale-name" name="fullName" autoComplete="name" placeholder="Full name*" required maxLength={100} className={inputClass} />

        <label htmlFor="wholesale-email" className="sr-only">Your email (required)</label>
        <input id="wholesale-email" name="email" type="email" autoComplete="email" placeholder="Your Email*" required maxLength={254} className={inputClass} />

        <label htmlFor="wholesale-url" className="sr-only">Instagram or website URL</label>
        <input id="wholesale-url" name="url" type="text" inputMode="url" autoComplete="url" placeholder="URL (Instagram or website)" maxLength={500} className={inputClass} />

        <label htmlFor="wholesale-message" className="sr-only">Tell us about yourself</label>
        <textarea id="wholesale-message" name="message" placeholder="Tell us about yourself!" rows={5} maxLength={3000} className={`${fieldClass} min-h-[186px] resize-y py-5`} />

        <button type="submit" className={`font-league min-h-11 w-full cursor-pointer bg-foreground px-5 py-0.5 text-[clamp(20px,2vw,26px)] min-[900px]:min-h-[clamp(30px,3vw,40px)] leading-none text-[#fff4de] hover:bg-[#b81742] ${focusClass}`}>
          Submit
        </button>
      </fieldset>
    </form>
  );
}
