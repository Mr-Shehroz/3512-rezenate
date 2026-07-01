// Footer.tsx
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const Footer = () => {
  const footerRef = useRef<HTMLElement>(null);
  const bgOverlayRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const paraRef = useRef<HTMLParagraphElement>(null);
  const copyrightRef = useRef<HTMLDivElement>(null);

  // ---- infinite logo-mark loop — independent of scroll, runs forever ----
  useEffect(() => {
    if (!svgRef.current) return;

    const paths = svgRef.current.querySelectorAll("path");

    // position + scale everything first, THEN reveal — all in one
    // synchronous block, so there's no frame where paths are visible in
    // the wrong (assembled) state
    gsap.set(paths[2], {
      x: 30,
      y: -30,
      scale: 0.25,
      transformOrigin: "center center",
    });
    gsap.set(paths[1], {
      x: 50,
      y: -50,
      scale: 1,
      transformOrigin: "center center",
    });
    gsap.set(paths[0], {
      x: 70,
      y: -70,
      scale: 1,
      transformOrigin: "center center",
    });
    gsap.set(paths, { opacity: 1 });

    const tl = gsap.timeline({ repeat: -1 });

    tl.to(paths[2], { x: 0, y: 0, duration: 0.5, ease: "power2.out" }, 0).to(
      paths[2],
      { scale: 1, duration: 0.4, ease: "back.out(1.7)" },
      0.5
    )
      .to(paths[1], { x: 0, y: 0, duration: 0.6, ease: "back.out(1.7)" }, 0.9)
      .to(paths[0], { x: 0, y: 0, duration: 0.6, ease: "back.out(1.7)" }, 1.8)
      .to(
        paths,
        {
          scale: 0,
          opacity: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: "power2.inOut",
        },
        "+=1.2"
      )
      .set(paths[2], { x: 30, y: -30, scale: 0.25 })
      .set([paths[0], paths[1]], {
        x: (i) => [70, 50][i],
        y: (i) => [-70, -50][i],
        scale: 1,
      });

    tl.eventCallback("onRepeat", () => {
      gsap.set(paths, { opacity: 1 });
    });

    return () => {
      tl.kill();
    };
  }, []);

  // ---- entrance animation — plays once when the footer scrolls into view ----
  useEffect(() => {
    if (!footerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.set(bgOverlayRef.current, { opacity: 0.55 });
      gsap.set(headingRef.current, {
        opacity: 0,
        y: 30,
        filter: "blur(10px)",
        letterSpacing: "0.08em",
      });
      gsap.set(paraRef.current, { opacity: 0, y: 24 });
      gsap.set(copyrightRef.current, { opacity: 0, y: 16 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 80%",
          toggleActions: "play none none none",
          invalidateOnRefresh: true,
        },
      });

      tl.to(bgOverlayRef.current, {
        opacity: 0,
        duration: 1.6,
        ease: "power2.out",
      })
        .to(
          headingRef.current,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            letterSpacing: "0em",
            duration: 0.9,
            ease: "power3.out",
          },
          "-=1.1"
        )
        .to(
          paraRef.current,
          { opacity: 1, y: 0, duration: 0.75, ease: "power2.out" },
          "-=0.5"
        )
        .to(
          copyrightRef.current,
          { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
          "-=0.3"
        );
    }, footerRef);

    // same font/resize refresh safety net used elsewhere on this site
    const refresh = () => ScrollTrigger.refresh();
    requestAnimationFrame(() => requestAnimationFrame(refresh));
    if (document.fonts?.ready) document.fonts.ready.then(refresh);
    window.addEventListener("load", refresh);
    const t = setTimeout(refresh, 800);

    let resizeTimeout: ReturnType<typeof setTimeout>;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(refresh, 200);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      ctx.revert();
      window.removeEventListener("load", refresh);
      window.removeEventListener("resize", handleResize);
      clearTimeout(t);
      clearTimeout(resizeTimeout);
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      className="bg-[url(/footers.webp)] bg-cover bg-center min-h-screen text-white pt-[11vh] relative overflow-hidden"
    >
      {/* dark veil that fades away on entrance — makes the bg image feel
          like it's revealing itself rather than just sitting there */}
      <div
        ref={bgOverlayRef}
        className="absolute inset-0 bg-black pointer-events-none z-10"
      />

      <svg
        ref={svgRef}
        xmlnsXlink="http://www.w3.org/1999/xlink"
        xmlns="http://www.w3.org/2000/svg"
        width="144"
        height="145"
        viewBox="0 0 144 145"
        fill="none"
        className="absolute md:top-[41.5vh] top-[48vh] left-1/2 -translate-x-1/2 z-20 [&_path]:opacity-0 md:w-[145px] md:h-[145px] w-[100px] h-[100px]"
      >
        <path
          d="M143.934 0H0L24.4609 24.6053C32.1567 32.3465 42.6217 36.6994 53.5374 36.6994H106.337V89.5543C106.337 100.43 110.658 110.859 118.349 118.548L143.934 144.128V0Z"
          fill="white"
        ></path>
        <path
          d="M92.099 51.6011H0.22168L25.5057 76.8803C32.8194 84.1926 42.7381 88.3004 53.0802 88.3004H55.1701V90.8272C55.1701 101.172 59.28 111.093 66.5956 118.407L92.099 143.906V51.6011Z"
          fill="white"
        ></path>
        <path
          d="M40.7108 143.906V103.203H0L40.7108 143.906Z"
          fill="white"
        ></path>
      </svg>

      <div className="text-center relative z-20 lg:px-0 px-4 md:px-6">
        <h2
          ref={headingRef}
          className="font-boldonse font-normal 2xl:text-[34px] xl:text-[32px] md:text-[28px] text-[24px] leading-[151%] text-[#F6F6F6]"
        >
          Lead The Way.
        </h2>
        <p
          ref={paraRef}
          className="font-outfit 2xl:text-[24px] xl:text-[22px] text-[20px] text-[#F6F6F6] leading-[115%] 2xl:max-w-[1036px] xl:max-w-[960px] max-w-[870px] mx-auto mt-[2vh]"
        >
          10% of every retainer supports a cause our clients care about. We also
          make a matching donation to a charity chosen by their new leader,
          because good business should always leave the world better than it
          found it.
        </p>
      </div>

      <div
        ref={copyrightRef}
        className="text-center absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
      >
        <h5 className="font-outfit font-normal text-[#F6F6F6] 2xl:text-[28px] lg:text-[24px] md:text-[22px] text-[18px] leading-[115%]">
          © Rezenate 2026. All rights reserved.
        </h5>
      </div>
    </footer>
  );
};

export default Footer;