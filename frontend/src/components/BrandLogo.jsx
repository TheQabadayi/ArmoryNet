import React from 'react';

export default function BrandLogo({ size = 36, inverted = false }) {
  const outerFill = inverted ? '#ffffff' : '#0f4c31';
  const shieldFill = inverted ? '#f0f7f3' : '#146c43';
  const innerFill = inverted ? '#0f4c31' : '#0b3422';
  const strokeMain = inverted ? '#0f4c31' : '#ffffff';
  const chevronPrimary = '#ffffff';
  const chevronSecondary = '#a7d7bc';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <rect width="64" height="64" rx="14" fill={outerFill} />
      <path
        d="M32 7.5L51 15V31.5C51 43.8 42.8 53 32 57C21.2 53 13 43.8 13 31.5V15L32 7.5Z"
        fill={shieldFill}
        stroke={strokeMain}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M32 13L45.5 18.4V31C45.5 40.2 39.6 47.4 32 50.8C24.4 47.4 18.5 40.2 18.5 31V18.4L32 13Z"
        fill={innerFill}
      />
      <path
        d="M22.5 34L32 24.5L41.5 34"
        stroke={chevronPrimary}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25.5 41L32 34.5L38.5 41"
        stroke={chevronSecondary}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon
        points="32,16.5 33.4,19.7 36.9,20 34.2,22.2 35,25.6 32,23.8 29,25.6 29.8,22.2 27.1,20 30.6,19.7"
        fill="#ffffff"
      />
    </svg>
  );
}
