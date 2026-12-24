import React from 'react';
import type { CustomButtonAssetSpec } from '../../config/customButtons';

interface CustomImageButtonProps {
  spec: CustomButtonAssetSpec;
  onClick: () => void;
  className?: string;
}

/**
 * Renders a clickable custom PNG button directly with `object-fit: contain`.
 * No placeholder, filename text, or old CSS button styling.
 */
export const CustomImageButton: React.FC<CustomImageButtonProps> = ({
  spec,
  onClick,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={spec.label}
      style={{
        width: `${spec.displayWidth}px`,
        height: `${spec.displayHeight}px`,
      }}
      className={`relative p-0 bg-transparent border-0 outline-none flex items-center justify-center shrink-0 cursor-pointer select-none transition-transform duration-100 ease-out active:scale-[0.94] hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-amber-300 ${className}`}
    >
      <img
        src={spec.src}
        alt={spec.label}
        draggable={false}
        className="w-full h-full object-contain pointer-events-none select-none"
      />
    </button>
  );
};
