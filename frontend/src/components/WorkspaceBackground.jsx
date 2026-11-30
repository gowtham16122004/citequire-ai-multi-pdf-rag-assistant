import React from 'react';

/**
 * WorkspaceBackground.jsx
 * 
 * Decorative Grid Background & Directional Spotlight for CiteQuire AI Chat Homepage.
 * Inspired by Aceternity UI (https://ui.aceternity.com - MIT License).
 * Adapted for CiteQuire's light canvas (#FAFAFC), brand tokens (#6254D9, #B8ACFA),
 * and standard React JSX + CSS architecture (zero external animation / CSS-in-JS dependencies).
 * 
 * Layer 1: Base canvas (#FAFAFC) - inherited from container.
 * Layer 2: Faded grid background (.workspace-bg__grid) with radial edge masking.
 * Layer 3: Soft directional spotlight (.workspace-bg__spotlight) pointing upper-left to center.
 * Layer 4: Interactive homepage content (z-index: 1).
 */
export const WorkspaceBackground = ({ className = '', fill = '#B8ACFA' }) => {
  return (
    <div
      className={`workspace-bg ${className}`}
      aria-hidden="true"
      role="presentation"
    >
      {/* Layer 2: Faded 40px Grid Background */}
      <div className="workspace-bg__grid" />

      {/* Layer 2.5: Soft Static Purple/Lavender Glow behind Hero Area */}
      <div className="workspace-bg__hero-glow" />

      {/* Layer 3: Soft Directional Spotlight SVG */}
      <svg
        className="workspace-bg__spotlight"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 3787 2842"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <g filter="url(#citequire-spotlight-filter)">
          <ellipse
            cx="1924.71"
            cy="273.501"
            rx="1924.71"
            ry="273.501"
            transform="matrix(-0.822377 -0.568943 -0.568943 0.822377 3631.88 2291.09)"
            fill={fill}
            fillOpacity="0.10"
          />
        </g>
        <defs>
          <filter
            id="citequire-spotlight-filter"
            x="0.860352"
            y="0.838989"
            width="3785.16"
            height="2840.26"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feBlend
              mode="normal"
              in="SourceGraphic"
              in2="BackgroundImageFix"
              result="shape"
            />
            <feGaussianBlur
              stdDeviation="151"
              result="effect1_foregroundBlur_spotlight"
            />
          </filter>
        </defs>
      </svg>
    </div>
  );
};

export default WorkspaceBackground;
