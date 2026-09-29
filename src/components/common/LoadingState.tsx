import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ message = 'Memuat game...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
      <div className="relative">
        <Loader2 className="w-12 h-12 text-chondro-red animate-spin" />
        <div className="absolute inset-0 w-12 h-12 bg-chondro-red/20 blur-xl rounded-full" />
      </div>
      <p className="text-sm font-semibold text-slate-300 animate-pulse">{message}</p>
    </div>
  );
};
