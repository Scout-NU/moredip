import SubscribeForm from "./subscribe-form";

export const metadata = { title: "Join the waitlist | MoreDip" };

export default function WaitlistPage() {
  return (
    <section
      className="relative flex min-h-[560px] w-full items-center justify-center overflow-hidden bg-[#d9d9d9] bg-cover px-6 py-16 md:min-h-[clamp(600px,52vw,820px)]"
      style={{
        /* Cropped to the tubs, leaving out most of the people around them */
        backgroundImage: "url('/images/waitlist-tubs.jpg')",
        backgroundPosition: "center 25%",
      }}
      aria-labelledby="waitlist-heading"
    >
      {/* Dark overlay so the heading and form stand out from the photo */}
      <div className="absolute inset-0 bg-black/55" aria-hidden="true" />

      <div className="relative w-full min-w-0 max-w-[630px]">
        <h1
          id="waitlist-heading"
          className="font-league mb-8 text-center text-[64px] leading-[1.05] text-foreground md:mb-14 md:text-[clamp(72px,7vw,108px)] [text-shadow:0_2px_8px_rgba(0,0,0,0.4)]"
        >
          Join the Dip Club
        </h1>

        <SubscribeForm />
      </div>
    </section>
  );
}
