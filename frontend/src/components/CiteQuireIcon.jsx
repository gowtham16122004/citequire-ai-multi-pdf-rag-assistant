import React from 'react';

export const CiteQuireIcon = ({ size = 30, className = "" }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* C Monogram */}
      <path
        d="M61 21H39Q21 21 21 40V60Q21 79 40 79H61"
        stroke="#18181B"
        strokeWidth="10"
        strokeLinecap="round"
      />
      {/* Q Research Node */}
      <circle
        cx="65"
        cy="41"
        r="19"
        stroke="#6254D9"
        strokeWidth="8"
      />
      {/* Q Tail */}
      <path
        d="M77 55L91 70"
        stroke="#6254D9"
        strokeWidth="8"
        strokeLinecap="round"
      />
    </svg>
  );
};
