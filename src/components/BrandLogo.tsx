import React from "react";
import { BRAND_CONFIG } from "@/config/brand";

interface BrandLogoProps {
  compact?: boolean;
  darkText?: boolean;
}

export function BrandLogo({ compact = false, darkText = true }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 min-w-0">
      {/* Geometric Globe Node Icon matching clean modern corporate style */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="h-9 w-9 sm:h-10 sm:w-10 shrink-0"
      >
        <defs>
          <linearGradient id="brandGlobeGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="55%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#0EA5E9" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="27" stroke="url(#brandGlobeGrad)" strokeWidth="2.4" fill="#F5F3FF" />
        <ellipse cx="32" cy="32" rx="13.5" ry="27" stroke="url(#brandGlobeGrad)" strokeWidth="1.6" />
        <ellipse cx="32" cy="32" rx="27" ry="10.5" stroke="url(#brandGlobeGrad)" strokeWidth="1.6" />
        <path
          d="M12 18 L52 46 M52 18 L12 46 M32 5 L32 59 M5 32 L59 32"
          stroke="url(#brandGlobeGrad)"
          strokeWidth="1.3"
          strokeOpacity="0.65"
        />
        <polygon
          points="32,12 46,24 41,44 23,44 18,24"
          stroke="#6D28D9"
          strokeWidth="1.5"
          fill="#7C3AED"
          fillOpacity="0.15"
        />
        <circle cx="32" cy="12" r="2.6" fill="#6D28D9" />
        <circle cx="46" cy="24" r="2.3" fill="#4F46E5" />
        <circle cx="41" cy="44" r="2.3" fill="#0EA5E9" />
        <circle cx="23" cy="44" r="2.3" fill="#6D28D9" />
        <circle cx="18" cy="24" r="2.3" fill="#7C3AED" />
        <circle cx="32" cy="30" r="3.4" fill="#5B21B6" />
      </svg>

      {!compact && (
        <span className="leading-none min-w-0">
          <span
            className={`font-heading text-sm sm:text-base font-extrabold tracking-wide block truncate ${
              darkText
                ? "bg-gradient-to-r from-brand-700 via-indigo-700 to-sky-600 bg-clip-text text-transparent"
                : "text-white"
            }`}
          >
            SPARK
          </span>
          <span
            className={`block text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-[0.14em] mt-0.5 truncate ${
              darkText ? "text-slate-500" : "text-purple-200"
            }`}
            title={BRAND_CONFIG.name}
          >
            DIGITAL ARCHITECTURE
          </span>
        </span>
      )}
    </span>
  );
}
