import React, { useState } from 'react';

interface CiosLogoProps {
  className?: string;
}

export const CiosLogo: React.FC<CiosLogoProps> = ({ className = 'h-10 w-auto' }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`inline-flex flex-col items-end justify-center bg-white px-2.5 py-1 ${className}`}
      >
        <span className="font-display text-lg font-extrabold italic leading-none tracking-tight text-[#2793DD]">
          cios
        </span>
        <span className="text-[9px] font-bold italic tracking-wider text-slate-900">
          ZUIDWEST-NL
        </span>
      </div>
    );
  }

  return (
    <img
      src="/assets/aistudio/OIP_518db71b.webp"
      alt="CIOS Zuidwest-NL logo"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-contain ${className}`}
    />
  );
};
