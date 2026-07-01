// Banner.tsx
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import Particles from "./ui/particles";

const Banner = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const gradientRef = useRef<HTMLDivElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const ringWrapRef = useRef<HTMLDivElement>(null);
  const bannerContainerRef = useRef<HTMLDivElement>(null);
  const bannerTrackRef = useRef<HTMLDivElement>(null);

  // entrance animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(logoRef.current, {
        opacity: 0,
        scale: 0.7,
        rotate: -8,
        filter: "blur(12px)",
      });
      gsap.set(glowRef.current, { opacity: 0, scale: 0.6 });
      gsap.set(headingRef.current, {
        opacity: 0,
        y: 30,
        letterSpacing: "0.15em",
        filter: "blur(6px)",
      });
      gsap.set(gradientRef.current, { opacity: 0 });

      const tl = gsap.timeline({ paused: true });

      tl.to(gradientRef.current, {
        opacity: 1,
        duration: 1.8,
        ease: "power2.out",
      })
        .to(
          glowRef.current,
          { opacity: 0.6, scale: 1, duration: 1.4, ease: "power2.out" },
          "-=1.4"
        )
        .to(
          logoRef.current,
          {
            opacity: 1,
            scale: 1,
            rotate: 0,
            filter: "blur(0px)",
            duration: 1.2,
            ease: "back.out(1.4)",
          },
          "-=1.1"
        )
        .to(
          headingRef.current,
          {
            opacity: 1,
            y: 0,
            letterSpacing: "0em",
            filter: "blur(0px)",
            duration: 1,
            ease: "power3.out",
          },
          "-=0.5"
        );

      const section = sectionRef.current;
      if (!section) return;

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            tl.play();
            observer.disconnect();
          }
        },
        { threshold: 0.2 }
      );

      observer.observe(section);

      return () => observer.disconnect();
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // slow ambient drift on the background gradient
  useEffect(() => {
    const gradient = gradientRef.current;
    if (!gradient) return;

    const tl = gsap.timeline({
      repeat: -1,
      yoyo: true,
      defaults: { ease: "sine.inOut" },
    });

    tl.to(gradient, { backgroundPosition: "52% 48%", duration: 10 }, 0);

    return () => {
      tl.kill();
    };
  }, []);

  // smooth wave animation for the single banner image
  useEffect(() => {
    const track = bannerTrackRef.current;
    if (!track) return;

    const img = track.querySelector<HTMLImageElement>(".banner-image");
    if (!img) return;

    const tl = gsap.timeline({
      repeat: -1,
      yoyo: true,
      defaults: { ease: "sine.inOut" },
    });

    tl.to(img, { y: "+=30", scaleY: 1.08, duration: 3.5 }, 0).to(
      img,
      { rotation: 1.5, scaleX: 1.015, duration: 4.2 },
      0
    );

    return () => {
      tl.kill();
    };
  }, []);

  // ---- continuous expanding rings from behind the logo — each ring
  // spawns at scale 0/full opacity centered on the logo, grows outward
  // while fading to nothing, then restarts. Staggering multiple rings on
  // a repeating loop with a repeatDelay offset per ring creates a
  // continuous "circles coming and going" ripple, like sonar/radar pulses,
  // rather than one ring repeating in isolation. ----
  useEffect(() => {
    const wrap = ringWrapRef.current;
    if (!wrap) return;

    const rings = wrap.querySelectorAll<HTMLSpanElement>(".ring-pulse");
    if (!rings.length) return;

    const tweens: gsap.core.Tween[] = [];

    rings.forEach((ring, i) => {
      gsap.set(ring, { scale: 0.15, opacity: 0 });

      const tween = gsap.to(ring, {
        scale: 2.6,
        opacity: 0,
        duration: 3.6,
        ease: "power2.out",
        repeat: -1,
        delay: i * (3.6 / rings.length), // even stagger so a new ring is always mid-expansion
        onStart: () => gsap.set(ring, { opacity: 0.85 }),
        onRepeat: () => gsap.set(ring, { opacity: 0.85, scale: 0.15 }),
      });

      tweens.push(tween);
    });

    return () => {
      tweens.forEach((t) => t.kill());
    };
  }, []);

  // mouse-driven tilt + glow follow on the logo
  useEffect(() => {
    const section = sectionRef.current;
    const wrap = logoWrapRef.current;
    const logo = logoRef.current;
    const glow = glowRef.current;
    if (!section || !wrap || !logo || !glow) return;

    const quickX = gsap.quickTo(logo, "rotateY", { duration: 0.6, ease: "power3.out" });
    const quickY = gsap.quickTo(logo, "rotateX", { duration: 0.6, ease: "power3.out" });
    const quickLogoX = gsap.quickTo(logo, "x", { duration: 0.8, ease: "power3.out" });
    const quickLogoY = gsap.quickTo(logo, "y", { duration: 0.8, ease: "power3.out" });
    const quickGlowX = gsap.quickTo(glow, "x", { duration: 1, ease: "power3.out" });
    const quickGlowY = gsap.quickTo(glow, "y", { duration: 1, ease: "power3.out" });

    const handleMove = (e: MouseEvent) => {
      const rect = wrap.getBoundingClientRect();
      const relX = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const relY = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);

      const clampedX = Math.max(-1, Math.min(1, relX));
      const clampedY = Math.max(-1, Math.min(1, relY));

      quickX(clampedX * 14);
      quickY(clampedY * -14);
      quickLogoX(clampedX * 18);
      quickLogoY(clampedY * 18);
      quickGlowX(clampedX * 30);
      quickGlowY(clampedY * 30);
    };

    const handleLeave = () => {
      quickX(0);
      quickY(0);
      quickLogoX(0);
      quickLogoY(0);
      quickGlowX(0);
      quickGlowY(0);
    };

    section.addEventListener("mousemove", handleMove);
    section.addEventListener("mouseleave", handleLeave);

    return () => {
      section.removeEventListener("mousemove", handleMove);
      section.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-black md:pb-[6vh]"
      style={{ perspective: "1000px" }}
    >
      <div>
        <div
          ref={gradientRef}
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              radial-gradient(circle at 50% 22%, rgba(149,100,244,0.45) 0%, rgba(149,100,244,0.18) 28%, rgba(0,0,0,0) 55%),
              radial-gradient(circle at 50% 45%, rgba(74,42,110,0.35) 0%, rgba(0,0,0,0) 60%),
              linear-gradient(180deg, #000000 0%, #0a0612 40%, #000000 100%)
            `,
            backgroundSize: "140% 140%, 160% 160%, 100% 100%",
            backgroundPosition: "50% 50%, 50% 50%, 50% 50%",
          }}
        />

        <Particles />

        <div
          ref={logoWrapRef}
          className="flex justify-center absolute xl:top-20 lg:top-30 top-40 left-1/2 -translate-x-1/2"
          style={{ transformStyle: "preserve-3d" }}
        >
          <div
            ref={glowRef}
            className="absolute inset-0 m-auto w-[500px] h-[500px] rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(149,100,244,0.55) 0%, rgba(149,100,244,0) 70%)",
              filter: "blur(20px)",
            }}
          />

          {/* continuous expanding rings — sit behind the logo (z-0), in
              front of the glow, so they visually "emanate from" it */}
          <div
            ref={ringWrapRef}
            className="absolute inset-0 m-auto xl:w-[500px] xl:h-[500px] md:w-[400px] md:h-[400px] w-[200px] h-[200px] pointer-events-none z-0"
          >
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="ring-pulse absolute inset-0 m-auto w-full h-full rounded-full border-2"
                style={{ borderColor: "rgba(149,100,244,0.8)" }}
              />
            ))}
          </div>

          <img
            ref={logoRef}
            src="/banner-logo.webp"
            alt="logo"
            className="relative z-10 2xl:w-[729px] 2xl:h-[729px] xl:w-[600px] xl:h-[600px] lg:w-[500px] lg:h-[500px] md:w-[400px] md:h-[400px] w-[250px] h-[250px] will-change-transform"
            style={{ transformStyle: "preserve-3d" }}
          />
        </div>

        <div
          ref={bannerContainerRef}
          className="absolute top-[46vh] w-full overflow-hidden"
          style={{ height: "504px" }}
        >
          <div ref={bannerTrackRef} className="flex" style={{ willChange: "transform" }}>
            <img
              src="/banner.webp"
              alt="banner"
              className="banner-image w-full md:h-[504px] h-[180px] object-cover"
              style={{
                willChange: "transform",
                transformOrigin: "center center",
              }}
            />
          </div>
        </div>

        <div className="flex justify-center items-center mt-[69.5vh] relative z-10">
          <h1
            ref={headingRef}
            className="font-boldonse font-normal 2xl:text-[125px] xl:text-[100px] md:text-[80px] text-[10vw] leading-[152%] uppercase text-white mt-[-10vh] md:mt-0"
          >
            Lead The Way
          </h1>
        </div>
      </div>
    </section>
  );
};

export default Banner;