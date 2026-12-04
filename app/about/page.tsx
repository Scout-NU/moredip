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

      <section
        id="home"
        className="grid min-h-[480px] w-full grid-cols-1 bg-[#FFF2DF] md:min-h-[550px] md:grid-cols-2"
      >
        <div className="flex items-center justify-center py-12">
    <div
      className="aspect-square w-[min(80vw,500px)] overflow-hidden rounded-full bg-[#d9d9d9] bg-cover bg-center"
      style={{
        backgroundImage: "url('/images/about-labeling-tubs.jpg')",
      }}
    />
  </div>

      <div className="flex flex-col items-start justify-center">
        <h1 className="font-league text-[40px] font-normal leading-[1.05] text-[#F94513] sm:text-[54px] lg:text-[70px]">
          Wait, how did we get here?
        </h1>

        <p className="max-w-[550px] mt-6 text-[25px] font-normal leading-[normal] text-black">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam sit amet semper diam. Sed quis sollicitudin est. Sed dolor lorem, pharetra eget lacus vel, convallis pharetra orci. Pellentesque sit amet est nibh. Mauris quis elit et orci euismod efficitur. Suspendisse sodales porttitor turpis at malesuada. Mauris sagittis ipsum tortor, ut tempus justo lacinia sed. Cras aliquet sit amet orci nec venenatis. Maecenas varius semper nulla et rhoncus. Quisque eu ipsum rutrum, pretium metus sit amet, volutpat ipsum. 
        </p>
      </div>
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

  <div className="mx-auto mt-12 grid max-w-[1400px] grid-cols-2 gap-x-8 gap-y-12 lg:mt-16 lg:grid-cols-4">
    {whyMoreDip.map((reason) => (
      <div key={reason.image} className="flex flex-col items-center text-center">
        <div
          className="aspect-square w-[min(38vw,320px)] rounded-full bg-[#d9d9d9] bg-cover bg-center lg:w-full lg:max-w-[320px]"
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
  