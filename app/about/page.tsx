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
    label: "reason why",
  },
  {
    image: "/images/why-booth.jpg",
    alt: "MoreDip booth at an outdoor market",
    label: "reason why",
  },
  {
    image: "/images/why-tubs.jpg",
    alt: "Mexican Street Corn and Spinach Artichoke tubs up close",
    label: "reason why",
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
      <section
        id="home"
        className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-8 bg-[#FFF2DF] px-6 py-10 md:min-h-[550px] md:grid-cols-2 md:gap-x-10 md:gap-y-6 md:px-12 md:py-12 lg:px-16"
      >
        {/* Circle */}
        <div className="flex items-center justify-center md:row-span-2">
          <div
            className="aspect-square w-[min(38vw,180px)] overflow-hidden rounded-full bg-[#d9d9d9] bg-cover bg-center md:w-[min(40vw,500px)]"
            style={{
              backgroundImage: "url('/images/about-labeling-tubs.jpg')",
            }}
          />
        </div>

        {/* Heading */}
        <h1 className="font-league text-[40px] font-normal leading-[1.05] text-[#F94513] sm:text-[54px] md:self-end lg:text-[70px]">
          Wait, how did we get here?
        </h1>

        {/* Paragraph */}
        <p className="col-span-2 px-2 text-[22px] font-normal leading-[normal] text-black sm:px-4 sm:text-[25px] md:col-span-1 md:col-start-2 md:max-w-[550px] md:self-start md:px-0">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam sit amet semper diam. Sed quis sollicitudin est. Sed dolor lorem, pharetra eget lacus vel, convallis pharetra orci. Pellentesque sit amet est nibh. Mauris quis elit et orci euismod efficitur. Suspendisse sodales porttitor turpis at malesuada. Mauris sagittis ipsum tortor, ut tempus justo lacinia sed. Cras aliquet sit amet orci nec venenatis. Maecenas varius semper nulla et rhoncus. Quisque eu ipsum rutrum, pretium metus sit amet, volutpat ipsum.
        </p>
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
    {/* <TextConveyor
      text="MORE TO DIP INTO."
      background="#FFD208"
      color="#17A6DE"
    /> */}

      </div>
    );
  }
  