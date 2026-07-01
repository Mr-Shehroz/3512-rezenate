"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import Link from "next/link";

const Logo = () => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const paths = svgRef.current.querySelectorAll("path");

    gsap.set(paths[2], {
      scale: 0.25,
      opacity: 1,
      transformOrigin: "center center",
    });
    gsap.set([paths[0], paths[1]], {
      scale: 1,
      opacity: 1,
      transformOrigin: "center center",
    });

    // no repeatDelay — reset happens invisibly (opacity 0) right before next cycle starts
    const tl = gsap.timeline({ repeat: -1 });

    // --- ARROW 3 (paths[2]) — dot, then becomes shape ---
    tl.fromTo(
      paths[2],
      { x: 30, y: -30 },
      { x: 0, y: 0, duration: 0.5, ease: "power2.out" },
      0
    ).to(paths[2], { scale: 1, duration: 0.4, ease: "back.out(1.7)" }, 0.5)

      // --- ARROW 2 (paths[1]) — comes in already as full arrow ---
      .fromTo(
        paths[1],
        { x: 50, y: -50 },
        { x: 0, y: 0, duration: 0.6, ease: "back.out(1.7)" },
        0.9
      )

      // --- ARROW 1 (paths[0]) — comes in already as full arrow ---
      .fromTo(
        paths[0],
        { x: 70, y: -70 },
        { x: 0, y: 0, duration: 0.6, ease: "back.out(1.7)" },
        1.8
      )

      // hold the fully assembled logo for a moment
      .to(
        paths,
        {
          scale: 0,
          opacity: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: "power2.inOut",
        },
        "+=1.2" // shorter hold before exit — tweak this for pacing
      )

      // reset positions WHILE invisible (opacity 0), then fade back in
      // as part of the very next tween — no dead pause showing a static dot
      .set(paths[2], { x: 30, y: -30, scale: 0.25 })
      .set([paths[0], paths[1]], {
        x: (i) => [70, 50][i],
        y: (i) => [-70, -50][i],
        scale: 1,
      });
    // timeline repeats immediately from time 0 here — paths are still opacity:0
    // from the exit tween, and the very first tween of the next loop animates
    // x/y, so opacity needs to come back up at the start of each loop:
    tl.eventCallback("onRepeat", () => {
      gsap.set(paths, { opacity: 1 });
    });

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <section>
      <Link href={"#"} className="flex flex-col justify-center items-center md:gap-1.5">
        <div>
          <svg
            ref={svgRef}
            xmlnsXlink="http://www.w3.org/1999/xlink"
            xmlns="http://www.w3.org/2000/svg"
            width="51"
            height="51"
            viewBox="0 0 51 51"
            fill="none"
            className="w-[30px] lg:w-[51px] md:w-[40px]"
          >
            <path
              d="M50.1239 1.90735e-06H0L2.49058 2.50577C9.0288 9.08386 17.9205 12.7828 27.1952 12.7828H37.0313V22.6809C37.0313 31.9189 40.701 40.7785 47.2333 47.3107L50.1239 50.2014V1.90735e-06Z"
              fill="white"
            ></path>
            <path
              d="M32.0737 17.9733H0.078125L8.36888 26.2641C11.2451 29.1403 15.146 30.7561 19.2135 30.7561C19.2135 34.9228 20.8687 38.9189 23.8151 41.8652L32.0737 50.1239V17.9733Z"
              fill="white"
            ></path>
            <path
              d="M14.1772 50.1239V35.9467H0L14.1772 50.1239Z"
              fill="white"
            ></path>
          </svg>
        </div>
        <div>
          <img
            src="/logo.webp"
            alt="logo"
            className="lg:w-[237.74px] w-[150px] w-[100px] lg:h-[39.93px] h-auto"
          />
        </div>
      </Link>
    </section>
  );
};

export default Logo;