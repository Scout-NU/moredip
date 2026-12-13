
"use client";

import { useEffect, useRef, type ReactNode } from "react";

/*
  Shared speed for every conveyor on the site, in pixels per second.
  Change this one number to speed up or slow down all conveyors.
*/
export const CONVEYOR_SPEED_PX_PER_SECOND = 80;

export default function ConveyorTrack({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = ref.current;
    if (!track) return;

    const update = () => {
      const loopDistance = track.scrollWidth / 2;

      if (loopDistance > 0) {
        track.style.animationDuration = `${
          loopDistance / CONVEYOR_SPEED_PX_PER_SECOND
        }s`;
      }
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(track);

    if (track.parentElement) {
      observer.observe(track.parentElement);
    }

    window.addEventListener("load", update);

    return () => {
      observer.disconnect();
      window.removeEventListener("load", update);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}