import React from 'react';
import { ImagePlus } from 'lucide-react';
import { useRunnerStore } from '../../hooks/useRunnerStore';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', size = 'lg' }) => {
  const { logoUrl } = useRunnerStore();

  const sizeMap = {
    sm: 'h-12 max-w-[180px]',
    md: 'h-20 max-w-[260px]',
    lg: 'h-28 sm:h-32 max-w-[340px]',
  }[size];

  if (logoUrl) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <img
          src={logoUrl}
          alt="Logo Resmi Chondro Adventure"
          className={`${sizeMap} w-auto object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.35)] select-none`}
        />
      </div>
    );
  }

  // Area placeholder sementara sampai admin mengupload logo resmi melalui Dashboard Admin
  return (
    <div
      className={`flex flex-col items-center justify-center text-center px-5 py-3 rounded-3xl border-2 border-dashed border-amber-300/90 bg-slate-900/55 backdrop-blur-md shadow-xl ${sizeMap} ${className}`}
    >
      <div className="flex items-center gap-2 text-amber-300">
        <ImagePlus className="w-5 h-5 shrink-0" />
        <span className="font-display font-black text-sm sm:text-base tracking-wide uppercase">
          AREA LOGO RESMI
        </span>
      </div>
      <p className="text-[11px] font-semibold text-amber-100/85 mt-0.5 leading-tight">
        CHONDRO ADVENTURE — Upload logo di Admin &gt; Branding
      </p>
    </div>
  );
};
