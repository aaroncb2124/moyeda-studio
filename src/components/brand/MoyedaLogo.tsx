import React from "react";

interface MoyedaLogoProps {
  variant?: "light" | "dark";
  compact?: boolean;
  className?: string;
}

/**
 * Architectural monogram inspired by Moyeda Studio's minimalist line-art "M".
 */
export function MoyedaLogo({
  variant = "dark",
  compact = false,
  className = "",
}: MoyedaLogoProps) {
  const strokeColor = variant === "light" ? "#FDFBF8" : "#141414";
  const accentColor = variant === "light" ? "#C8B39A" : "#9C856B";
  const textColor = variant === "light" ? "text-chalk" : "text-obsidian";
  const subColor = variant === "light" ? "text-chalk/70" : "text-stone-muted";

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3.5 ${className}`}>
      <svg
        width={compact ? 30 : 34}
        height={compact ? 30 : 34}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 sm:h-[38px] sm:w-[38px]"
      >
        {/* Outer architectural spire + asymmetric roofline M */}
        <path
          d="M10 40V8M10 14L23 26.5L38 14V40"
          stroke={strokeColor}
          strokeWidth="1.6"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        {/* Inner structural projection line */}
        <path
          d="M16 40V22L23 28.8L32 21V40"
          stroke={accentColor}
          strokeWidth="1.2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        {/* Ground datum baseline */}
        <path
          d="M6 40H42"
          stroke={strokeColor}
          strokeWidth="1.1"
          strokeOpacity="0.45"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-serif text-base font-medium tracking-[0.2em] uppercase sm:text-lg sm:tracking-[0.22em] ${textColor}`}
        >
          MOYEDA
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[8.5px] font-medium tracking-[0.2em] uppercase sm:text-[9.5px] sm:tracking-[0.32em] ${subColor}`}
          >
            STUDIO · ARQUITECTURA
          </span>
        )}
      </div>
    </div>
  );
}
