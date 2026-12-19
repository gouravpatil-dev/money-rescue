import React from 'react';

// Solid evergreen mark with a serif rupee sign, next to a serif wordmark.
export default function Logo({ size = 'md' }) {
  const box = size === 'lg' ? 'w-9 h-9 text-[20px]' : 'w-8 h-8 text-[18px]';
  const word = size === 'lg' ? 'text-[22px]' : 'text-[19px]';
  return (
    <div className="flex items-center gap-2.5">
      <div className={`${box} rounded-lg bg-accent text-onAccent font-display font-semibold flex items-center justify-center`}>₹</div>
      <div className={`font-display font-semibold tracking-[-0.01em] text-text ${word}`}>Money Rescue</div>
    </div>
  );
}
