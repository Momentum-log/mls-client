"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Flat, minimalist animated shipping-route artwork for auth showcase panels.
 * Uses only solid brand colours (no gradients) and respects prefers-reduced-motion.
 */
export function AuthRouteBackdrop() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none select-none"
    >
      {/* Subtle coordinate dot grid */}
      <svg
        viewBox="0 0 600 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        {/* Secondary upper shipping corridor */}
        <motion.path
          d="M-40 240 C 120 170, 260 310, 420 210 S 590 120, 660 160"
          fill="none"
          stroke="var(--color-white, #ffffff)"
          strokeOpacity="0.12"
          strokeWidth="2"
          strokeDasharray="3 12"
          strokeLinecap="round"
          animate={
            prefersReducedMotion ? undefined : { strokeDashoffset: [0, -60] }
          }
          transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
        />

        {/* Primary diagonal courier route */}
        <motion.path
          d="M-20 720 C 160 580, 300 760, 460 560 S 640 300, 700 360"
          fill="none"
          stroke="var(--color-white, #ffffff)"
          strokeOpacity="0.22"
          strokeWidth="2.5"
          strokeDasharray="4 12"
          strokeLinecap="round"
          animate={
            prefersReducedMotion ? undefined : { strokeDashoffset: [0, -64] }
          }
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        />

        {/* Lower return corridor */}
        <motion.path
          d="M-30 840 C 180 780, 360 860, 540 730 S 640 640, 680 650"
          fill="none"
          stroke="var(--color-field-ring, #a9cbec)"
          strokeOpacity="0.16"
          strokeWidth="2"
          strokeDasharray="2 10"
          strokeLinecap="round"
          animate={
            prefersReducedMotion ? undefined : { strokeDashoffset: [0, 48] }
          }
          transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
        />

        {/* Pulsing hub node 1 — Primary active hub (yellow) */}
        <motion.circle
          cx="460"
          cy="560"
          r="20"
          fill="none"
          stroke="var(--color-brand-yellow, #fcb417)"
          strokeWidth="2"
          strokeOpacity="0.35"
          animate={
            prefersReducedMotion
              ? undefined
              : { r: [10, 28, 10], strokeOpacity: [0.55, 0, 0.55] }
          }
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        />
        <circle cx="460" cy="560" r="7" fill="var(--color-brand-yellow, #fcb417)" />

        {/* Pulsing hub node 2 — Origin hub (white) */}
        <motion.circle
          cx="155"
          cy="642"
          r="14"
          fill="none"
          stroke="var(--color-white, #ffffff)"
          strokeWidth="1.5"
          strokeOpacity="0.3"
          animate={
            prefersReducedMotion
              ? undefined
              : { r: [8, 22, 8], strokeOpacity: [0.45, 0, 0.45] }
          }
          transition={{
            duration: 4,
            delay: 0.9,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <circle cx="155" cy="642" r="5" fill="var(--color-white, #ffffff)" />

        {/* Pulsing hub node 3 — Upper transit hub (yellow) */}
        <motion.circle
          cx="420"
          cy="210"
          r="14"
          fill="none"
          stroke="var(--color-brand-yellow, #fcb417)"
          strokeWidth="1.5"
          strokeOpacity="0.3"
          animate={
            prefersReducedMotion
              ? undefined
              : { r: [7, 20, 7], strokeOpacity: [0.45, 0, 0.45] }
          }
          transition={{
            duration: 4.6,
            delay: 1.6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <circle cx="420" cy="210" r="5.5" fill="var(--color-brand-yellow, #fcb417)" />

        {/* Lower waypoint */}
        <circle
          cx="515"
          cy="746"
          r="4.5"
          fill="var(--color-white, #ffffff)"
          fillOpacity="0.6"
        />

        {/* Animated parcel beacon floating gently near main hub */}
        <motion.g
          animate={
            prefersReducedMotion
              ? undefined
              : { y: [0, -10, 0], x: [0, 4, 0] }
          }
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <rect
            x="484"
            y="518"
            width="64"
            height="32"
            rx="10"
            fill="var(--color-white, #ffffff)"
            fillOpacity="0.12"
            stroke="var(--color-white, #ffffff)"
            strokeOpacity="0.22"
            strokeWidth="1.25"
          />
          <circle cx="498" cy="534" r="4" fill="var(--color-brand-yellow, #fcb417)" />
          <rect
            x="508"
            y="531"
            width="28"
            height="6"
            rx="3"
            fill="var(--color-white, #ffffff)"
            fillOpacity="0.55"
          />
        </motion.g>

        {/* Secondary floating parcel tag near upper corridor */}
        <motion.g
          animate={
            prefersReducedMotion
              ? undefined
              : { y: [0, 8, 0], x: [0, -4, 0] }
          }
          transition={{
            duration: 6.4,
            delay: 1.2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <rect
            x="336"
            y="162"
            width="72"
            height="30"
            rx="10"
            fill="var(--color-white, #ffffff)"
            fillOpacity="0.1"
            stroke="var(--color-white, #ffffff)"
            strokeOpacity="0.18"
            strokeWidth="1.25"
          />
          <circle cx="350" cy="177" r="3.5" fill="var(--color-white, #ffffff)" />
          <rect
            x="360"
            y="174"
            width="36"
            height="6"
            rx="3"
            fill="var(--color-white, #ffffff)"
            fillOpacity="0.45"
          />
        </motion.g>
      </svg>
    </div>
  );
}
