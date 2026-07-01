// Section3.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Particles from "./ui/particles";

gsap.registerPlugin(ScrollTrigger);

const BRAND_COLOR = "#9564F4";

const values = [
  {
    id: "meraki",
    name: "Meraki",
    short: "We bring heart to everything we do.",
    long: "From the Greek for 'putting your soul into your work,' Meraki means pouring soul, care, and creativity into what we do, leaving a piece of ourselves in everything we touch. That spirit runs through every detail we craft, every leader we introduce, and every relationship we nurture.",
    image: "/card1.webp",
  },
  {
    id: "wisdom",
    name: "Wisdom",
    short: "We make thoughtful decisions.",
    long: "Every choice we make is guided by experience, reflection, and long-term thinking, not quick wins or surface impressions. Wisdom means seeing the whole board before making a move. It's how we honour both people and outcomes.",
    image: "/card2.webp",
  },
  {
    id: "rezolutionary",
    name: "Rezolutionary",
    short: "We believe everyone has the power to shape what happens next.",
    long: "To be Rezolutionary means acting with purpose and commitment. It's about taking ownership, creating meaningful change, and being intentional in how we show up. Even small steps, when taken deliberately, can create big waves.",
    image: "/card1.webp",
  },
  {
    id: "upekkha",
    name: "Upekkha",
    short: "We meet every moment with balance.",
    long: "From the Pali word for equanimity, Upekkha is the discipline of staying calm and clear in the face of uncertainty. It means holding perspective, choosing response over reaction, and staying grounded when others spiral. This is how we lead under pressure: with grace, clarity, and composure.",
    image: "/card2.webp",
  },
  {
    id: "cadence",
    name: "Cadence",
    short: "We move with rhythm and intention.",
    long: "We believe progress comes from having the insight and discipline to know exactly when to push forward, when to pause, and when to let things unfold. Cadence is how we stay purposeful without forcing and patient without drifting.",
    image: "/card1.webp",
  },
];

// Section2 is pinned for a long scroll distance, and Section3 sits with a
// negative top margin (mt-[-47vh]) pulling it up into Section2's pin/spacer
// zone. Because of that overlap, a plain "top X%" ScrollTrigger on a Section3
// element can be satisfied WHILE Section2 is still visually pinned — the
// document keeps scrolling internally even though Section2 looks frozen on
// screen. If that happens, the entrance tween finishes before the user ever
// sees Section2 unpin, so by the time Section3 is actually visible it's
// already fully revealed with no animation to see.
//
// Fix: compute each trigger's natural start position in absolute page
// pixels (same coordinate space GSAP uses internally), then clamp it so it
// can never fire before Section2's pin trigger has actually ended. We read
// Section2's real pin-end position via ScrollTrigger.getById("section2Pin")
// instead of guessing a fixed vh offset. DO NOT remove this — it's the fix
// for the "entrance already happened off-screen" bug.
const OVERLAP_BUFFER_PX = 80; // small overlap so the handoff still feels smooth, not delayed

const computeStart =
  (getEl: () => HTMLElement | null, viewportFraction: number) => () => {
    const el = getEl();
    if (!el) return 0;

    const vh = window.innerHeight;
    const elementTopAbsolute = el.getBoundingClientRect().top + window.scrollY;
    const naturalPx = elementTopAbsolute - vh * viewportFraction;

    const pin = ScrollTrigger.getById("section2Pin");
    const earliestAllowed = pin ? pin.end - OVERLAP_BUFFER_PX : 0;

    return Math.max(naturalPx, earliestAllowed);
  };

const Section3 = () => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeValue = values.find((v) => v.id === activeId);

  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const headingTextRef = useRef<HTMLHeadingElement>(null);
  const desktopCardRefs = useRef<HTMLButtonElement[]>([]);
  const mobileCardRefs = useRef<HTMLButtonElement[]>([]);

  const overlayRef = useRef<HTMLDivElement>(null);
  const overlayBgRef = useRef<HTMLDivElement>(null);
  const overlayGlowRef = useRef<HTMLDivElement>(null);
  const overlayContentRef = useRef<HTMLDivElement>(null);

  // entrance reveals — heading swipe + card drop-in/curtain-wipe
  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      // ---------- HEADING: accent line draw-in → clip-path swipe reveal + blur settle ----------
      gsap.set(lineRef.current, { scaleX: 0, transformOrigin: "left center" });
      gsap.set(headingTextRef.current, {
        clipPath: "inset(0 100% 0 0)",
        opacity: 0,
        y: 20,
        filter: "blur(10px)",
        letterSpacing: "0.08em",
      });

      const headingTl = gsap.timeline({
        scrollTrigger: {
          trigger: headingRef.current,
          start: computeStart(() => headingRef.current, 0.85),
          toggleActions: "play none none none",
          invalidateOnRefresh: true,
        },
      });

      headingTl
        .to(lineRef.current, { scaleX: 1, duration: 0.5, ease: "power3.out" })
        .to(
          headingTextRef.current,
          { opacity: 1, y: 0, duration: 0.2 },
          "<0.1"
        )
        .to(
          headingTextRef.current,
          {
            clipPath: "inset(0 0% 0 0)",
            filter: "blur(0px)",
            letterSpacing: "0em",
            duration: 1,
            ease: "power3.inOut",
          },
          "<"
        );

      // ---------- DESKTOP CARDS: 3D drop-in + image zoom-settle + color curtain wipe + text stagger ----------
      desktopCardRefs.current.forEach((el, i) => {
        if (!el) return;

        const image = el.querySelector(".card-image");
        const reveal = el.querySelector(".card-reveal");
        const textBits = el.querySelectorAll(".card-text-in");

        gsap.set(el, {
          opacity: 0,
          y: 90,
          rotateX: -35,
          scale: 0.82,
          transformPerspective: 900,
          transformOrigin: "center bottom",
        });
        gsap.set(image, { scale: 1.28 });
        gsap.set(reveal, { scaleX: 1, transformOrigin: "right center" });
        gsap.set(textBits, { opacity: 0, y: 16 });

        const cardTl = gsap.timeline({
          delay: i * 0.14, // manual stagger — all cards share ~same trigger point since they're in one row
          scrollTrigger: {
            trigger: el,
            start: computeStart(() => desktopCardRefs.current[i], 0.9),
            toggleActions: "play none none none",
            invalidateOnRefresh: true,
          },
        });

        cardTl
          .to(el, {
            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            duration: 0.85,
            ease: "power3.out",
          })
          .to(
            image,
            { scale: 1, duration: 1.3, ease: "power2.out" },
            "<"
          )
          .to(
            reveal,
            { scaleX: 0, duration: 0.65, ease: "power3.inOut" },
            "-=0.55"
          )
          .to(
            textBits,
            { opacity: 1, y: 0, duration: 0.45, stagger: 0.07, ease: "power2.out" },
            "-=0.25"
          );
      });

      // ---------- MOBILE CARDS: lighter version of the same recipe ----------
      mobileCardRefs.current.forEach((el, i) => {
        if (!el) return;

        const image = el.querySelector(".card-image");
        const reveal = el.querySelector(".card-reveal");
        const textBits = el.querySelectorAll(".card-text-in");

        gsap.set(el, { opacity: 0, y: 50, scale: 0.92 });
        gsap.set(image, { scale: 1.2 });
        gsap.set(reveal, { scaleX: 1, transformOrigin: "right center" });
        gsap.set(textBits, { opacity: 0, y: 12 });

        const cardTl = gsap.timeline({
          delay: i * 0.08,
          scrollTrigger: {
            trigger: el,
            start: computeStart(() => mobileCardRefs.current[i], 0.92),
            toggleActions: "play none none none",
            invalidateOnRefresh: true,
          },
        });

        cardTl
          .to(el, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "power3.out" })
          .to(image, { scale: 1, duration: 1, ease: "power2.out" }, "<")
          .to(reveal, { scaleX: 0, duration: 0.5, ease: "power3.inOut" }, "-=0.4")
          .to(
            textBits,
            { opacity: 1, y: 0, duration: 0.35, stagger: 0.06, ease: "power2.out" },
            "-=0.2"
          );
      });
    }, sectionRef);

    // Robust refresh scheduling — same reasoning as Section2: custom fonts
    // (boldonse/bartie) swapping in after "load" reflow text and shift every
    // ScrollTrigger position calculated before the swap. Since `start` here
    // is a function (recalculated on refresh), getting these refreshes right
    // matters even more than in Section2 — and Section2's pin trigger has
    // refreshPriority: 1 so its .end value is correct before these run.
    const refresh = () => ScrollTrigger.refresh();

    requestAnimationFrame(() => requestAnimationFrame(refresh));

    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh);
    }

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

  // overlay open / close animation
  useEffect(() => {
    if (!activeId) return;

    const ctx = gsap.context(() => {
      gsap.set(overlayRef.current, { opacity: 0, display: "flex" });
      gsap.set(overlayGlowRef.current, { scale: 1, opacity: 0.5 });
      gsap.set(overlayContentRef.current, { opacity: 0, y: 20 });

      const tl = gsap.timeline();
      tl.to(overlayRef.current, { opacity: 1, duration: 0.4, ease: "power2.out" })
        .to(
          overlayContentRef.current,
          { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
          "-=0.15"
        );

      // animated gradient drift
      gsap.to(overlayBgRef.current, {
        backgroundPosition: "100% 50%",
        duration: 12,
        repeat: -1,
        yoyo: true,
        ease: "none",
      });

      // pulsing glow
      gsap.to(overlayGlowRef.current, {
        scale: 1.15,
        opacity: 0.8,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut",
      });
    });

    return () => ctx.revert();
  }, [activeId]);

  const closeOverlay = () => {
    gsap.to(overlayRef.current, {
      opacity: 0,
      duration: 0.3,
      ease: "power1.in",
      onComplete: () => setActiveId(null),
    });
  };

  return (
    <section ref={sectionRef} className="2xl:px-16 xl:px-10 md:px-6 px-4 relative mt-[-47vh]">
      <div>
        <div ref={headingRef} className="text-center 2xl:max-w-[819px] xl:max-w-[780px] max-w-[680px] mx-auto">
          <div
            ref={lineRef}
            className="h-[3px] w-16 mx-auto mb-6"
            style={{ backgroundColor: BRAND_COLOR }}
          />
          <h2
            ref={headingTextRef}
            className="font-boldonse font-normal 2xl:text-[48px] xl:text-[42px] md:text-[36px] text-[30px] text-white leading-[151%] text-center"
          >
            The way we work should reflect the way we live.
          </h2>
        </div>

        {/* DESKTOP — pillar grid */}
        <div
          className="hidden md:flex justify-between mt-[7vh] gap-4 flex-wrap"
          style={{ perspective: "1200px" }}
        >
          {values.map((value, i) => (
            <button
              key={value.id}
              ref={(el) => {
                if (el) desktopCardRefs.current[i] = el;
              }}
              onClick={() => setActiveId(value.id)}
              style={{ transformStyle: "preserve-3d" }}
              className={`group relative 2xl:w-[19%] xl:w-[24%] lg:w-[31%] w-[45%] h-[473px] text-white rounded-[26px] overflow-hidden ${
                i % 2 === 1 ? "mt-[7vh]" : ""
              }`}
            >
              <img
                src={value.image}
                alt={value.name}
                className="card-image absolute inset-0 w-full h-full object-cover z-0"
              />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition-colors z-10" />

              {/* curtain wipe — sweeps away on entrance to reveal the image beneath */}
              <div
                className="card-reveal absolute inset-0 z-30"
                style={{ backgroundColor: BRAND_COLOR }}
              />

              <div className="absolute bottom-10 w-full text-center flex justify-center items-center flex-col z-20">
                <h3 className="card-text-in font-bartie font-normal xl:text-[18px] text-[16px] uppercase">
                  {value.name}
                </h3>
                <span className="card-text-in block h-[1.5px] bg-[#c9c9c9] w-0 group-hover:w-[60px] transition-all duration-500 my-2" />
                <h5 className="card-text-in font-boldonse font-normal xl:text-[16px] text-[15px] leading-[164%] max-w-[230px] w-full">
                  {value.short}
                </h5>
              </div>
            </button>
          ))}
        </div>

        {/* MOBILE — stacked cards */}
        <div className="flex md:hidden flex-col gap-5 mt-[5vh]">
          {values.map((value, i) => (
            <button
              key={value.id}
              ref={(el) => {
                if (el) mobileCardRefs.current[i] = el;
              }}
              onClick={() => setActiveId(value.id)}
              className="relative w-full h-[260px] text-white rounded-[20px] overflow-hidden"
            >
              <img
                src={value.image}
                alt={value.name}
                className="card-image absolute inset-0 w-full h-full object-cover z-0"
              />
              <div className="absolute inset-0 bg-black/35 z-10" />

              <div
                className="card-reveal absolute inset-0 z-30"
                style={{ backgroundColor: BRAND_COLOR }}
              />

              <div className="absolute bottom-6 w-full text-center px-4 z-20">
                <h3 className="card-text-in font-bartie font-normal text-[18px] uppercase">
                  {value.name}
                </h3>
                <h5 className="card-text-in font-boldonse font-normal text-[14px] leading-[150%] mt-1 break-words">
                  {value.short}
                </h5>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* EXPANDED OVERLAY */}
      {activeValue && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-50 hidden items-center justify-center px-6 overflow-hidden"
        >
          <div
            ref={overlayBgRef}
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(120deg, #2a1840, #4a2a6e, #1f1535, #3a2456)",
              backgroundSize: "300% 300%",
              backgroundPosition: "0% 50%",
            }}
          />

          <div className="absolute inset-0 opacity-70">
            <Particles />
          </div>

          <div
            ref={overlayGlowRef}
            className="absolute w-[700px] h-[700px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(149,100,244,0.35) 0%, rgba(149,100,244,0) 70%)",
            }}
          />

          <button
            onClick={closeOverlay}
            aria-label="Back to values"
            className="absolute top-8 right-8 z-10 w-11 h-11 rounded-full border border-white/30 flex items-center justify-center text-white hover:bg-white/10 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path
                d="M1 1L17 17M17 1L1 17"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <div
            ref={overlayContentRef}
            className="relative z-10 max-w-[680px] text-center text-white"
          >
            <h3 className="font-bartie font-normal lg:text-[40px] md:text-[30px] text-[20px] mb-6 uppercase">
              {activeValue.name}
            </h3>
            <p className="font-boldonse font-normal md:text-[18px] text-[14px] leading-[180%]">
              {activeValue.long}
            </p>

            <button
              onClick={closeOverlay}
              className="mt-10 text-sm uppercase tracking-widest border-b border-white/40 pb-1 hover:border-white transition-colors"
            >
              Back to Values
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default Section3;