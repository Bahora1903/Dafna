import React from 'react';

export default function Logo({ className = "h-10 w-auto" }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 210 54" 
      className={`${className} text-light-text-main dark:text-white transition-opacity hover:opacity-95`}
      aria-label="Dafna logo"
    >
      {/* Cyan vertical accent bar on the left of D */}
      <rect x="0" y="2" width="5" height="34" rx="1" fill="#009FE3" />

      {/* Main Brand Typography D A F N A */}
      <g fill="currentColor">
        {/* D */}
        <path d="M 12 2 H 27 C 35.5 2 41 7.5 41 19 C 41 30.5 35.5 36 27 36 H 12 V 2 Z M 19 8.5 V 29.5 H 26 C 30.5 29.5 33.5 25.5 33.5 19 C 33.5 12.5 30.5 8.5 26 8.5 H 19 Z" />

        {/* 1st A */}
        <path fillRule="evenodd" clipRule="evenodd" d="M 47 36 L 56 2 H 63 L 72 36 H 65 L 63 27 H 56 L 54 36 Z M 57.5 21 H 61.5 L 59.5 10.5 Z" />

        {/* F */}
        <path d="M 80 2 H 98 V 8.5 H 87.5 V 15.5 H 96 V 21.5 H 87.5 V 36 H 80 V 2 Z" />

        {/* N */}
        <path d="M 104 2 H 111.5 L 123.5 24 V 2 H 131 V 36 H 123.5 L 111.5 14 V 36 H 104 V 2 Z" />

        {/* 2nd A */}
        <path fillRule="evenodd" clipRule="evenodd" d="M 137 36 L 146 2 H 153 L 162 36 H 155 L 153 27 H 146 L 144 36 Z M 147.5 21 H 151.5 L 149.5 10.5 Z" />
      </g>

      {/* Slogan: ■ doimo birga */}
      <rect x="0" y="44" width="6" height="6" rx="0.5" fill="#009FE3" />
      <text 
        x="10.5" 
        y="50" 
        fontFamily="Inter, system-ui, sans-serif" 
        fontSize="10" 
        fontWeight="800" 
        fill="currentColor" 
        letterSpacing="0.03em"
        className="font-extrabold opacity-95"
      >
        doimo birga
      </text>
    </svg>
  );
}


