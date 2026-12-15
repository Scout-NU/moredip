"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { usePauseMotion } from "./accessibility-menu";


export type CloseupDip = {
  name: string;
  /* Section background, matches the dip's circle in the product conveyor */
  background: string;
  /* Circle border, matches the dip's circle in the product conveyor */
  border: string;
  /* Callout text color */
  textColor: string;
  closeupImage: string;
  /* Name shown under the tub */
  carouselTitle: string;
  /* Callout text, in calloutAngles order */
  callouts: string[];
};


/* ========================================
   Canvas layouts
   Every position is in "canvas units" and scales with the canvas width.
======================================== */

type CanvasLayout = {
  width: number;
  height: number;
  circleX: number;
  circleY: number;
  circleRadius: number;
  /* Space between the arrow tip and the circle edge */
  arrowGap: number;
  /* Length of every arrow */
  arrowLength: number;
  /* Space between the arrow tail and its callout text */
  textGap: number;
  textSize: number;
  textMaxWidth: number;
  /* Arrow directions: upper left, upper right, lower left, lower right */
  angles: number[];
  /* "side": text beside the arrow tail. "stacked": text above or below it */
  textPlacement: "side" | "stacked";
};

/* Desktop: wide canvas, callouts to the left and right of the tub */
const DESKTOP: CanvasLayout = {
  width: 1300,
  height: 600,
  circleX: 650,
  circleY: 300,
  circleRadius: 260,
  arrowGap: 18,
  arrowLength: 90,
  textGap: 12,
  textSize: 36,
  textMaxWidth: 260,
  angles: [210, -30, 150, 30],
  textPlacement: "side",
};

/* Mobile and tablet: narrow canvas, callouts above and below the tub */
const MOBILE: CanvasLayout = {
  width: 400,
  height: 460,
  circleX: 200,
  circleY: 230,
  circleRadius: 105,
  arrowGap: 10,
  arrowLength: 42,
  textGap: 6,
  textSize: 22,
  textMaxWidth: 150,
  angles: [-120, -60, 120, 60],
  textPlacement: "stacked",
};

/* Largest the mobile canvas gets, so tablets don't get a huge tub */
const MOBILE_MAX_WIDTH = "520px";

/*
  Room left for the sticky header, section padding and carousel
  controls when fitting the canvas to the screen height.
*/
const RESERVED_SCREEN_HEIGHT = "300px";

/* How long each dip stays on screen before the carousel moves on */
const AUTOPLAY_INTERVAL_MS = 5000;

type Callout = {
  isLeft: boolean;
  isTop: boolean;
  tail: { x: number; y: number };
  tip: { x: number; y: number };
};

function buildCallouts(layout: CanvasLayout): Callout[] {
  return layout.angles.map((angle) => {
    const radians = (angle * Math.PI) / 180;
    const dx = Math.cos(radians);
    const dy = Math.sin(radians);

    const tipDistance = layout.circleRadius + layout.arrowGap;
    const tailDistance = tipDistance + layout.arrowLength;

    return {
      isLeft: dx < 0,
      isTop: dy < 0,
      tail: {
        x: layout.circleX + dx * tailDistance,
        y: layout.circleY + dy * tailDistance,
      },
      tip: {
        x: layout.circleX + dx * tipDistance,
        y: layout.circleY + dy * tipDistance,
      },
    };
  });
}

const DESKTOP_CALLOUTS = buildCallouts(DESKTOP);
const MOBILE_CALLOUTS = buildCallouts(MOBILE);

/* Converts canvas units to CSS values */
const cqw = (layout: CanvasLayout, units: number) =>
  `${(units / layout.width) * 100}cqw`;
const percentX = (layout: CanvasLayout, x: number) =>
  `${(x / layout.width) * 100}%`;
const percentY = (layout: CanvasLayout, y: number) =>
  `${(y / layout.height) * 100}%`;


/* Callout Arrows */

function CalloutArrows({
  layout,
  callouts,
  color,
  idPrefix,
}: {
  layout: CanvasLayout;
  callouts: Callout[];
  color: string;
  /* Each canvas needs its own marker id, since both are in the page */
  idPrefix: string;
}) {
  const markerId = `${idPrefix}-arrowhead`;

  return (
    <svg
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      aria-hidden="true"
    >
      <defs>
        <marker
          id={markerId}
          markerWidth="15"
          markerHeight="15"
          refX="11"
          refY="7.5"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path
            d="M 2 2 L 12 7.5 L 2 13"
            fill="none"
            stroke={color}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-[stroke] duration-500"
          />
        </marker>
      </defs>

      {callouts.map((callout, index) => (
        <line
          key={index}
          x1={callout.tail.x}
          y1={callout.tail.y}
          x2={callout.tip.x}
          y2={callout.tip.y}
          stroke={color}
          strokeWidth="3"
          className="transition-[stroke] duration-500"
          strokeLinecap="round"
          markerEnd={`url(#${markerId})`}
        />
      ))}
    </svg>
  );
}

function CalloutText({
  layout,
  callout,
  color,
  text,
}: {
  layout: CanvasLayout;
  callout: Callout;
  color: string;
  text: string;
}) {
  let position: CSSProperties;

  if (layout.textPlacement === "side") {
    /* Text sits beside the arrow tail, pointing away from the tub */
    const anchorX = callout.isLeft
      ? callout.tail.x - layout.textGap
      : callout.tail.x + layout.textGap;

    position = {
      left: percentX(layout, anchorX),
      top: percentY(layout, callout.tail.y),
      transform: callout.isLeft ? "translate(-100%, -50%)" : "translate(0, -50%)",
      textAlign: callout.isLeft ? "right" : "left",
    };
  } else {
    /* Text sits centered above (top arrows) or below (bottom arrows) the tail */
    const anchorY = callout.isTop
      ? callout.tail.y - layout.textGap
      : callout.tail.y + layout.textGap;

    position = {
      left: percentX(layout, callout.tail.x),
      top: percentY(layout, anchorY),
      transform: callout.isTop ? "translate(-50%, -100%)" : "translate(-50%, 0)",
      textAlign: "center",
    };
  }

  return (
    <p
      className="absolute z-30 font-bold leading-[1.1] transition-colors duration-500 [text-shadow:0_2px_4px_rgba(0,0,0,0.25)]"
      style={{
        ...position,
        width: cqw(layout, layout.textMaxWidth),
        fontSize: cqw(layout, layout.textSize),
        color,
      }}
    >
      {text}
    </p>
  );
}

/* Closeup Circle */

function CloseupCircle({
  dip,
  layout,
  sizes,
}: {
  dip: CloseupDip;
  layout: CanvasLayout;
  sizes: string;
}) {
  return (
    <div
      className="absolute z-10 aspect-square overflow-hidden rounded-full"
      style={{
        left: percentX(layout, layout.circleX - layout.circleRadius),
        top: percentY(layout, layout.circleY - layout.circleRadius),
        width: percentX(layout, layout.circleRadius * 2),
      }}
    >
      <Image
        key={dip.closeupImage}
        src={dip.closeupImage}
        alt={`Close up of MoreDip ${dip.name}`}
        fill
        sizes={sizes}
        className="rounded-full object-cover motion-safe:animate-[closeup-fade_500ms_ease-out]"
      />
    </div>
  );
}

/* Carousel Controls */

function ArrowButton({
  direction,
  onClick,
  color,
  className = "",
  style,
}: {
  direction: "previous" | "next";
  onClick: () => void;
  color: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "previous" ? "Previous dip" : "Next dip"}
      className={`flex shrink-0 cursor-pointer items-center justify-center p-1 transition-transform duration-200 hover:scale-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${className}`}
      style={{ color, ...style }}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-10 w-10"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {direction === "previous" ? (
          <path d="M15 4 L7 12 L15 20" />
        ) : (
          <path d="M9 4 L17 12 L9 20" />
        )}
      </svg>
    </button>
  );
}

function DipTitle({
  dip,
  announce,
}: {
  dip: CloseupDip;
  /* Screen readers announce dip changes only while autoplay is paused */
  announce: boolean;
}) {
  return (
    <p
      className="min-w-[200px] text-center text-[24px] font-bold uppercase leading-tight [text-shadow:0_2px_4px_rgba(0,0,0,0.25)]"
      style={{ color: dip.textColor }}
      aria-live={announce ? "polite" : "off"}
    >
      {dip.carouselTitle}
    </p>
  );
}

function DipDots({
  dips,
  index,
  onSelect,
}: {
  dips: CloseupDip[];
  index: number;
  onSelect: (index: number) => void;
}) {
  const dip = dips[index];

  return (
    <div className="flex gap-2">
      {dips.map((d, i) => (
        <button
          key={d.name}
          type="button"
          onClick={() => onSelect(i)}
          aria-label={`Show ${d.name}`}
          aria-current={i === index}
          className="h-3 w-3 cursor-pointer rounded-full border-2 transition-colors"
          style={{
            borderColor: dip.border,
            backgroundColor: i === index ? dip.border : "transparent",
          }}
        />
      ))}
    </div>
  );
}

/* Dip closeup carousel */

export default function DipCloseupCarousel({
  dips,
}: {
  dips: CloseupDip[];
}) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const dip = dips[index];


  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  /*
    Autoplay. The timer restarts whenever the dip changes, so a manual
    click always gets the full interval before the next automatic move.
    It pauses while the visitor hovers over or tabs into the section.
  */
  const pauseMotion = usePauseMotion();
  const paused = hovered || focused || reducedMotion || pauseMotion;

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(
      () => setIndex((i) => (i + 1) % dips.length),
      AUTOPLAY_INTERVAL_MS
    );
    return () => window.clearTimeout(timer);
  }, [index, paused, dips.length]);

  const previous = () => setIndex((i) => (i - 1 + dips.length) % dips.length);
  const next = () => setIndex((i) => (i + 1) % dips.length);

  return (
    <section
      id="about"
      className="w-full overflow-hidden px-4 pb-8 pt-10 transition-colors duration-500 lg:py-10"
      style={{ backgroundColor: dip.background }}
      aria-roledescription="carousel"
      aria-label="Dip close ups"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
    >
      {/* Desktop layout */}

      <div className="hidden lg:block">
        {/*
          Fixed-ratio canvas. Its width is limited by the page width,
          a 1300px maximum, and the screen height, so the whole section
          fits on screen.
        */}
        <div
          className="relative mx-auto"
          style={{
            width: `min(100%, ${DESKTOP.width}px, calc((100vh - ${RESERVED_SCREEN_HEIGHT}) * ${DESKTOP.width} / ${DESKTOP.height}))`,
            aspectRatio: `${DESKTOP.width} / ${DESKTOP.height}`,
            containerType: "inline-size",
          }}
        >
          <CloseupCircle dip={dip} layout={DESKTOP} sizes="520px" />

          {DESKTOP_CALLOUTS.map((callout, i) => (
            <CalloutText
              key={i}
              layout={DESKTOP}
              callout={callout}
              color={dip.textColor}
              text={dip.callouts[i]}
            />
          ))}

          <CalloutArrows
            layout={DESKTOP}
            callouts={DESKTOP_CALLOUTS}
            color={dip.textColor}
            idPrefix="desktop"
          />
        </div>

        <div className="mt-4 flex items-center justify-center gap-6">
          <ArrowButton direction="previous" onClick={previous} color={dip.border} />
          <div className="flex flex-col items-center gap-2">
            <DipTitle dip={dip} announce={paused} />
            <DipDots dips={dips} index={index} onSelect={setIndex} />
          </div>
          <ArrowButton direction="next" onClick={next} color={dip.border} />
        </div>
      </div>

      {/* Mobile and tablet layout */}

      <div className="flex flex-col items-center gap-2 lg:hidden">
        {/* Dip name at the top */}
        <DipTitle dip={dip} announce={paused} />

        {/* Scaled-down canvas: tub, callouts with arrows, chevrons on the sides */}
        <div
          className="relative w-full"
          style={{
            maxWidth: MOBILE_MAX_WIDTH,
            aspectRatio: `${MOBILE.width} / ${MOBILE.height}`,
            containerType: "inline-size",
          }}
        >
          <CloseupCircle
            dip={dip}
            layout={MOBILE}
            sizes="(min-width: 640px) 280px, 55vw"
          />

          {MOBILE_CALLOUTS.map((callout, i) => (
            <CalloutText
              key={i}
              layout={MOBILE}
              callout={callout}
              color={dip.textColor}
              text={dip.callouts[i]}
            />
          ))}

          <CalloutArrows
            layout={MOBILE}
            callouts={MOBILE_CALLOUTS}
            color={dip.textColor}
            idPrefix="mobile"
          />

          {/* Previous and next chevrons on either side of the tub */}
          <ArrowButton
            direction="previous"
            onClick={previous}
            color={dip.border}
            className="absolute left-0 z-40 -translate-y-1/2"
            style={{ top: percentY(MOBILE, MOBILE.circleY) }}
          />
          <ArrowButton
            direction="next"
            onClick={next}
            color={dip.border}
            className="absolute right-0 z-40 -translate-y-1/2"
            style={{ top: percentY(MOBILE, MOBILE.circleY) }}
          />
        </div>

        {/* Shop now */}
        <Link
          href="/products"
          className="text-[24px] font-bold uppercase underline underline-offset-4 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4"
          style={{ color: dip.textColor }}
        >
          Shop now
        </Link>
      </div>
    </section>
  );
}
