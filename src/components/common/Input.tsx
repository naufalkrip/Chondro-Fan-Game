import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  className = '',
  ...props
}) => {
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && <div className="absolute left-3.5 text-slate-400 pointer-events-none">{icon}</div>}
        <input
          className={`w-full bg-chondro-surface/90 border border-white/10 focus:border-chondro-red focus:ring-2 focus:ring-chondro-red/30 rounded-xl py-3 text-white placeholder-slate-500 text-sm transition-all duration-200 outline-none ${
            icon ? 'pl-10 pr-4' : 'px-4'
          } ${error ? 'border-red-500 ring-2 ring-red-500/30' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-400 font-medium">{error}</p>}
    </div>
  );
};
