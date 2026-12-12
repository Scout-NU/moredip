import Image from "next/image";
import TextConveyor from "../components/text-conveyor";

/* Photos and captions for the "Why MoreDip?" circles */
const whyMoreDip = [
  {
    image: "/images/why-sampling.jpg",
    alt: "MoreDip samples being served at a table",
    label: "WOMAN OWNED",
  },
  {
    image: "/images/why-friends.jpg",
    alt: "Two friends holding up MoreDip tubs",
    label: "Made from real ingredients",
  },
  {
    image: "/images/why-booth.jpg",
    alt: "MoreDip booth at an outdoor market",
    label: "No GMOs",
  },
  {
    image: "/images/why-tubs.jpg",
    alt: "Mexican Street Corn and Spinach Artichoke tubs up close",
    label: "No artificial flavors",
  },
];

export default function Home() {
    return (
      <div className="w-full min-w-0 overflow-x-clip">

      <section id="aboutPage" className="w-full">
        <Image
          src="/images/about-header-tubs.jpg"
          alt="Three MoreDip tubs on sand"
          width={2048}
          height={459}
          priority
          className="block h-auto w-full"
        />
      </section>

      {/*
        Mobile: circle and heading side by side, paragraph full width below.
        Tablet and up: circle on the left, heading and paragraph on the right.
      */}
      <section className="about-story">
        <div
          className="about-founder-image"
          style={{
            backgroundImage: "url('/images/sevinch.jpg')",
          }}
        />

        <h1>Wait, how did we get here?</h1>

        <p>
          MOREDIP was born from a simple idea: eating better shouldn&apos;t mean 
          giving up the foods you love. After one too many post-workout snacks that 
          left me wishing my favorite dips came with more nutritional value, I decided 
          to make my own.
        </p>

        <p>
          I&apos;m Sevinch, the founder of MOREDIP, a first-generation American,
          lifelong snack lover, and someone who believes food can taste better,
          WHILE being better for you. With a background in computer science
          and business, I never imagined I&apos;d find myself building a food brand
          from scratch. But what started as experimenting in my kitchen to selling out 
          at fitness events, MOREDIP quickly turned into something bigger.
        </p>

        <p>
          I created MOREDIP to give your favorite dips a little more: more protein, more 
          thoughtful ingredients, and more reasons to bring people together. By reworking 
          familiar favorites with ingredients like Greek yogurt and cottage cheese, we&apos;re 
          making dips that deliver on the creamy textures and delicious flavors you already love, 
          without compromising on what goes into them.
        </p>

        <p>
          We&apos;re here for the people who want more out of their food and more
          out of life. Whether it&apos;s a night in with friends, a post-workout snack, or the 
          centerpiece of your next get-together, there&apos;s always room for a little more dip.
        </p>

        <strong>More to love. More to share. Always MOREDIP.</strong>
      </section>

      {/* Conveyor strip */}
    <TextConveyor
      text="BIG DIP ENERGY."
      background="#F94513"
      color="#FFD208"
    />

    {/* Why MoreDip */}
<section className="w-full bg-[#d62050] px-8 py-16 sm:px-12 lg:px-16 lg:py-24">
  <h2 className="font-league text-center text-[40px] font-normal leading-[1.05] text-[#FFD208] sm:text-[54px] lg:text-[70px]">
    Why MoreDip?
  </h2>

  {/* One per row on phones, two on tablets, four on desktop */}
        <div className="mx-auto mt-12 grid max-w-[1400px] grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {whyMoreDip.map((reason) => (
            <div key={reason.image} className="flex flex-col items-center text-center">
              <div
                className="aspect-square w-[min(70vw,320px)] rounded-full bg-[#d9d9d9] bg-cover bg-center sm:w-[min(38vw,320px)] lg:w-full lg:max-w-[320px]"
                style={{ backgroundImage: `url('${reason.image}')` }}
                role="img"
                aria-label={reason.alt}
              />
              <p className="mt-6 text-[24px] font-bold leading-[normal] text-[#FFD208] lg:text-[32px]">
                {reason.label}
              </p>
            </div>
          ))}
        </div>
</section>

    {/* Conveyor strip */}
    <TextConveyor
      text="MORE TO DIP INTO."
      background="#FFD208"
      color="#17A6DE"
    />

      </div>
    );
  }
  