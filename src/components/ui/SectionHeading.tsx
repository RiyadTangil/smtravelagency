import React from 'react';

export interface SectionHeadingProps {
  heading?: string;
  sub?: string | null;
  eyebrow?: string | null;
  light?: boolean;
  showBar?: boolean;
  className?: string;
}

export function SectionHeading({
  heading,
  sub,
  eyebrow,
  light = false,
  showBar = true,
  className = '',
}: SectionHeadingProps) {
  return (
    <div data-reveal="true" className={`flex flex-col gap-1.5 ${className}`}>
      {showBar && !eyebrow && (
        <span aria-hidden="true" className="mb-3.5 h-0.5 w-7 bg-orange-deep" />
      )}
      {eyebrow && (
        <span
          className={`font-display text-label uppercase ${
            light ? 'text-orange-soft' : 'text-orange-deep'
          }`}
        >
          {eyebrow}
        </span>
      )}
      {heading && (
        <h2 className={`text-section ${light ? 'text-white' : 'text-ink'}`}>{heading}</h2>
      )}
      {sub && (
        <p
          className={`font-display text-lede ${
            light ? 'text-on-navy' : 'text-muted-label'
          }`}
        >
          {sub}
        </p>
      )}
    </div>
  );
}
