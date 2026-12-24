import React from 'react';

export interface AssetButtonProps {
  /** Optional custom transparent PNG background image for future asset swap */
  bgImageUrl?: string;
  /** Optional custom transparent PNG icon image for future asset swap */
  iconImageUrl?: string;
  /** Fallback Lucide/React icon when iconImageUrl is not set */
  icon?: React.ReactNode;
  /** Separate text label rendered independently from image assets */
  label?: React.ReactNode;
  sublabel?: React.ReactNode;
  /** Optional inline dimension/position overrides */
  width?: number | string;
  height?: number | string;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  labelClassName?: string;
  iconClassName?: string;
  layout?: 'horizontal' | 'vertical';
  ariaLabel?: string;
  title?: string;
  style?: React.CSSProperties;
}

/**
 * Asset-ready button wrapper designed so custom transparent PNG backgrounds
 * and icons can be plugged in later without rewriting layout or click logic.
 * Supports normal, hover, pressed, and disabled states.
 */
export const AssetButton: React.FC<AssetButtonProps> = ({
  bgImageUrl,
  iconImageUrl,
  icon,
  label,
  sublabel,
  width,
  height,
  disabled = false,
  onClick,
  className = '',
  labelClassName = '',
  iconClassName = '',
  layout = 'horizontal',
  ariaLabel,
  title,
  style,
}) => {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      title={title}
      style={{
        width,
        height,
        backgroundImage: bgImageUrl ? `url(${bgImageUrl})` : undefined,
        backgroundSize: bgImageUrl ? '100% 100%' : undefined,
        backgroundRepeat: bgImageUrl ? 'no-repeat' : undefined,
        backgroundPosition: bgImageUrl ? 'center' : undefined,
        ...style,
      }}
      className={`relative inline-flex items-center justify-center select-none overflow-hidden transition-all duration-150 ${
        layout === 'vertical' ? 'flex-col' : 'flex-row'
      } ${
        disabled
          ? 'opacity-65 cursor-not-allowed grayscale-[20%]'
          : 'cursor-pointer hover:brightness-105 active:scale-[0.96]'
      } ${className}`}
    >
      {iconImageUrl ? (
        <img
          src={iconImageUrl}
          alt=""
          draggable={false}
          className={`object-contain pointer-events-none shrink-0 ${iconClassName}`}
        />
      ) : (
        icon && <span className={`pointer-events-none shrink-0 ${iconClassName}`}>{icon}</span>
      )}

      {label && (
        <span className={`pointer-events-none leading-tight ${labelClassName}`}>
          {label}
        </span>
      )}
      {sublabel && <span className="pointer-events-none leading-tight">{sublabel}</span>}
    </button>
  );
};
