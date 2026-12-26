import React from 'react';

// AAMADMI retail brand mark: shopping basket forming an 'A', with a rising leaf.
// Aam aadmi = the common person; retail for everyone.
export default function AamadmiLogo({ className = 'h-8 w-auto', rounded = 'rounded-lg' }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} role="img" aria-label="AAMADMI">
      <svg viewBox="0 0 64 64" className="h-full w-auto shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="60" height="60" rx="14" fill="#0F766E" />
        <path d="M32 12 L50 48 H42 L32 28 L22 48 H14 Z" fill="#FFFFFF" />
        <rect x="24" y="38" width="16" height="5" rx="2.5" fill="#F59E0B" />
        <path d="M40 10 q10 -4 12 6 q-10 4 -12 -6" fill="#34D399" />
      </svg>
      <span className="font-extrabold tracking-wide text-teal-800">AAMADMI</span>
    </span>
  );
}
