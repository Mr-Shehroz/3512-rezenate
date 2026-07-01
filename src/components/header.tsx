"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Logo from "./ui/logo";

gsap.registerPlugin(ScrollTrigger);

const Header = () => {
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuLinksRef = useRef<HTMLAnchorElement[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (!headerRef.current) return;
    gsap.fromTo(
      headerRef.current,
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 1, delay: 0.8, ease: "power2.out" },
    );
  }, []);

  // toggle nav color to black once Section2 is reached — no end point, so it
  // stays dark for the rest of the scroll and only reverts if you scroll
  // back up above the trigger point
  useEffect(() => {
    const target = document.querySelector("#section2");
    if (!target) return;

    const st = ScrollTrigger.create({
      trigger: target,
      start: "top 5%",
      onEnter: () => setIsDark(true),
      onLeaveBack: () => setIsDark(false),
    });

    return () => st.kill();
  }, []);

  useEffect(() => {
    if (!menuRef.current) return;

    if (isMenuOpen) {
      gsap.set(menuRef.current, { display: "flex" });
      gsap.fromTo(
        menuRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.4, ease: "power2.out" },
      );
      gsap.fromTo(
        menuLinksRef.current,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.08,
          delay: 0.15,
          ease: "power2.out",
        },
      );
    } else {
      gsap.to(menuRef.current, {
        opacity: 0,
        duration: 0.3,
        ease: "power2.in",
        onComplete: () => {
          gsap.set(menuRef.current, { display: "none" });
        },
      });
    }
  }, [isMenuOpen]);

  const navLinks = [
    "Home",
    "Philosophy",
    "How We Partner",
    "Founders",
    "Contact",
  ];

  return (
    <div>
      {/* <img
        src="/hero-grad.webp"
        alt="gradient"
        className="absolute top-0 right-0 z-10"
      /> */}
      <div className="fixed w-full z-50">
        <header
          ref={headerRef}
          className="flex justify-between items-center max-w-[1435px] mx-auto xl:px-10 md:px-6 px-4 md:mt-[20px] relative opacity-0"
        >
          {/* Contact us — hidden below 768px */}
          <div className="flex-1 justify-start hidden md:flex">
            <button
              className={`font-boldonse font-normal lg:text-[14.66px] text-[12px] leading-[100%]
        lg:w-[159px] lg:h-[45px] w-[120px] h-[38px] flex justify-center items-center
        rounded-full border-[1px] transition-colors duration-300
        ${
          isDark
            ? "text-black border-black/30 hover:bg-black hover:text-white hover:border-black"
            : "text-white border-white hover:bg-white hover:text-black hover:border-white"
        }`}
            >
              Contact us
            </button>
          </div>

          {/* Logo — left-aligned on mobile, centered from md upward */}
          <div
            className={`flex flex-1 justify-start md:justify-center scale-[0.7] sm:scale-90 md:scale-100 transition-[filter] duration-300 ${
              isDark ? "invert" : ""
            }`}
          >
            <Logo />
          </div>

          {/* Menu — always right */}
          <div className="flex flex-1 justify-end">
            <button
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className={`menu rounded-full w-[38px] h-[38px] sm:w-[45px] sm:h-[45px]
        flex justify-center items-center border-[1.5px] transition-all duration-300
        hover:scale-110 ${
          isDark
            ? "border-black/30 hover:bg-black/10"
            : "border-white hover:bg-white/10"
        }`}
              aria-label="Toggle menu"
              aria-expanded={isMenuOpen}
            >
              <img
                src="/menu.webp"
                alt="toggle"
                className={`w-[20px] sm:w-[26.52px] h-auto transition-all duration-300 ${
                  isMenuOpen ? "rotate-90" : ""
                } ${isDark ? "invert" : ""}`}
              />
            </button>
          </div>
        </header>

        {/* full-screen menu overlay */}
        <div
          ref={menuRef}
          className="hidden fixed inset-0 z-40 bg-black/95 flex-col items-center justify-center gap-6 sm:gap-8"
          style={{ opacity: 0 }}
        >
          {/* close button */}
          <button
            onClick={() => setIsMenuOpen(false)}
            className="absolute top-[20px] right-4 sm:right-6 md:right-10
      w-[38px] h-[38px] sm:w-[45px] sm:h-[45px] rounded-full
      flex justify-center items-center
      transition-all duration-300 hover:bg-white/10 hover:rotate-90"
            aria-label="Close menu"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M1 1L19 19M19 1L1 19"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {navLinks.map((link, i) => (
            <a
              key={link}
              href={`#${link.toLowerCase().replace(/\s+/g, "-")}`}
              ref={(el) => {
                if (el) menuLinksRef.current[i] = el;
              }}
              onClick={() => setIsMenuOpen(false)}
              className="font-boldonse text-white text-2xl sm:text-4xl lg:text-5xl uppercase
        tracking-wide hover:text-[#a685e6] transition-colors duration-300"
            >
              {link}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Header;