"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import card from "../../public/images/card.png";

// Keep the source available across delayed route mounts and Strict Mode replays.
let departing;

export default function TransitionCard({ location, alt, className }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const img = ref.current;
    const from = departing?.target === window.location.pathname &&
      performance.now() < departing.expires ? departing : null;
    let overlay;
    let tween;
    let frame;

    function remember(target) {
      const source = overlay ?? img;
      const rect = source.getBoundingClientRect();
      if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= innerHeight) return;
      departing = {
        location, target, rect,
        src: source.currentSrc || source.src,
        expires: performance.now() + 30000,
      };
    }

    function captureClick(event) {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.("a[href]");
      if (!link || link.origin !== window.location.origin || link.target === "_blank") return;
      const target = link.pathname;
      const crossing = location === "landing"
        ? target === "/login" || target === "/register"
        : target === "/";
      if (crossing) remember(target);
      else departing = null;
    }

    document.addEventListener("click", captureClick, true);

    function finish() {
      cancelAnimationFrame(frame);
      tween?.kill();
      overlay?.remove();
      overlay = null;
      img.style.visibility = "";
      window.removeEventListener("resize", finish);
      window.removeEventListener("scroll", finish);
    }

    if (from && from.location !== location && img.offsetWidth &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // A fixed copy escapes the auth panel's clipping and the hero's 3D tilt.
      overlay = img.cloneNode();
      overlay.removeAttribute("srcset");
      overlay.src = from.src;
      overlay.setAttribute("aria-hidden", "true");
      overlay.className = "fixed left-0 top-0 z-50 pointer-events-none max-w-none";
      document.body.appendChild(overlay);
      img.style.visibility = "hidden";
      const { left, top, width, height } = from.rect;
      gsap.set(overlay, { x: left, y: top, width, height, transformOrigin: "0 0" });

      // Measure after Next.js restores the destination scroll position.
      frame = requestAnimationFrame(() => {
        if (departing === from) departing = null;
        const to = img.getBoundingClientRect();
        if (!to.width || !to.height) return finish();
        window.addEventListener("resize", finish);
        window.addEventListener("scroll", finish);
        tween = gsap.to(overlay, {
          x: to.left,
          y: to.top,
          scaleX: to.width / width,
          scaleY: to.height / height,
          duration: 0.8,
          ease: "power2.inOut",
          onComplete: finish,
        });
      });
    }

    return () => {
      document.removeEventListener("click", captureClick, true);
      // Back/forward navigation can change the URL without a click.
      const target = window.location.pathname;
      if ((location === "landing" && ["/login", "/register"].includes(target)) ||
          (location === "auth" && target === "/")) {
        remember(target);
      }
      finish();
    };
  }, [location]);

  return <Image ref={ref} src={card} alt={alt} preload className={className} />;
}
