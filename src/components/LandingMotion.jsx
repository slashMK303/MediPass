"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function LandingMotion({ children }) {
  const root = useRef(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const select = gsap.utils.selector(root);
      const entrance = {
        opacity: 0,
        y: 20,
        duration: 1.2,
        ease: "power2.out",
        clearProps: "opacity,transform",
      };

      gsap.from(select("#welcome-heading"), { ...entrance });
      gsap.from(select("header"), { ...entrance, y: 0, duration: 1 });

      // TransitionCard hides the original while its fixed copy travels from auth.
      const [card] = select("[data-hero-card]");
      if (card.querySelector("img")?.style.visibility !== "hidden") {
        gsap.from(card, { ...entrance, y: 28, duration: 1.5 });
      }

      const blocks = select(
        "#heading-alur-kerja, #alur-kerja article, [data-faq-column], footer > div"
      );
      let previousTop;
      blocks.forEach((block) => {
        // Leave content already visible after scroll restoration untouched.
        const top = Math.round(block.getBoundingClientRect().top);
        if (top < window.innerHeight) return;
        const delay = top === previousTop ? 0.2 : 0;
        previousTop = top;
        gsap.from(block, {
          ...entrance,
          duration: block.closest("#alur-kerja") ? entrance.duration : 1,
          delay,
          scrollTrigger: { trigger: block, start: "top bottom", once: true },
        });
      });
    });
    return () => media.revert();
  }, { scope: root });

  return (
    <div ref={root} className="mp-landing min-h-screen flex flex-col">
      {children}
    </div>
  );
}
