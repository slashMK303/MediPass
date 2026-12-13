"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import heroHandCard from "../../public/images/card.png";

gsap.registerPlugin(useGSAP);

const PERSPECTIVE = 1100;
const MAX_ROTATE_Y = 8;
const MAX_ROTATE_X = 5;
const MAX_SHADOW_X = 14;
const MAX_SHADOW_Y = 8;
const IDLE_SHADOW_OPACITY = 0.25;
const ACTIVE_SHADOW_OPACITY = 0.5;

export default function LandingHeroCard() {
  const containerRef = useRef(null);
  const cardRef = useRef(null);
  const shadowRef = useRef(null);

  useGSAP(
    () => {
      const containerEl = containerRef.current;
      const cardEl = cardRef.current;
      const shadowEl = shadowRef.current;
      if (!containerEl || !cardEl || !shadowEl) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          canHover: "(hover: hover) and (pointer: fine)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (mmContext, mmContextSafe) => {
          const { canHover, reduceMotion } = mmContext.conditions;
          if (!canHover || reduceMotion) return;

          // Shared 3D vanishing point on parent container + clear any prior transformPerspective
          gsap.set(containerEl, { perspective: PERSPECTIVE });
          gsap.set(cardEl, {
            transformPerspective: 0,
            transformOrigin: "50% 72%",
            transformStyle: "preserve-3d",
            rotationX: 0,
            rotationY: 0,
          });

          const smoothCard = { duration: 0.75, ease: "power2.out" };
          const smoothShadow = { duration: 0.85, ease: "power2.out" };

          const clampUnit = gsap.utils.clamp(-1, 1);
          const rotYTo = gsap.utils.pipe(
            clampUnit,
            gsap.utils.mapRange(-1, 1, -MAX_ROTATE_Y, MAX_ROTATE_Y),
            gsap.quickTo(cardEl, "rotationY", smoothCard)
          );
          const rotXTo = gsap.utils.pipe(
            clampUnit,
            gsap.utils.mapRange(-1, 1, MAX_ROTATE_X, -MAX_ROTATE_X),
            gsap.quickTo(cardEl, "rotationX", smoothCard)
          );
          const shadowXTo = gsap.utils.pipe(
            clampUnit,
            gsap.utils.mapRange(-1, 1, MAX_SHADOW_X, -MAX_SHADOW_X),
            gsap.quickTo(shadowEl, "x", smoothShadow)
          );
          const shadowYTo = gsap.utils.pipe(
            clampUnit,
            gsap.utils.mapRange(-1, 1, MAX_SHADOW_Y, -MAX_SHADOW_Y),
            gsap.quickTo(shadowEl, "y", smoothShadow)
          );
          const shadowOpacityTo = gsap.quickTo(shadowEl, "opacity", {
            duration: 0.65,
            ease: "power2.out",
          });

          const onPointerMove = mmContextSafe((event) => {
            if (event.pointerType === "touch") return;
            const rect = containerEl.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;

            rotYTo(nx);
            rotXTo(ny);
            shadowXTo(nx);
            shadowYTo(ny);
            shadowOpacityTo(ACTIVE_SHADOW_OPACITY);
          });

          const onPointerLeave = mmContextSafe(() => {
            rotYTo(0);
            rotXTo(0);
            shadowXTo(0);
            shadowYTo(0);
            shadowOpacityTo(IDLE_SHADOW_OPACITY);
          });

          containerEl.addEventListener("pointermove", onPointerMove);
          containerEl.addEventListener("pointerleave", onPointerLeave);

          return () => {
            containerEl.removeEventListener("pointermove", onPointerMove);
            containerEl.removeEventListener("pointerleave", onPointerLeave);
          };
        }
      );

      return () => {
        mm.revert();
        gsap.set([containerEl, cardEl, shadowEl], { clearProps: "all" });
      };
    },
    {
      scope: containerRef,
      dependencies: [
        PERSPECTIVE,
        MAX_ROTATE_Y,
        MAX_ROTATE_X,
        MAX_SHADOW_X,
        MAX_SHADOW_Y,
      ],
      revertOnUpdate: true,
    }
  );

  return (
    /* Ubah ukuran gambar di class max-w-[...] di bawah ini (mobile -> sm -> lg -> xl) */
    <div
      ref={containerRef}
      className="relative mx-auto w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[540px] xl:max-w-[600px] select-none [perspective:1800px]"
    >
      {/* Layer kedalaman belakang: bayangan lembut bergerak berlawanan arah tilt */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[24%] top-[16%] bottom-[30%] -z-10 rounded-3xl bg-[#0f172a]/16 opacity-22 blur-2xl will-change-transform"
      />

      {/* Layer utama 3D perspective tilt: kartu + tangan */}
      <div ref={cardRef} className="pointer-events-none will-change-transform">
        <Image
          src={heroHandCard}
          alt="Tangan memegang Kartu Darurat MediPass berisi QR Code"
          priority
          className="block w-full h-auto drop-shadow-[0_18px_28px_rgba(15,23,42,0.14)]"
        />
      </div>
    </div>
  );
}
