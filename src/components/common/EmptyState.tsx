import React from 'react';
import { Button } from './Button';
import { HelpCircle, Plus } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  onAction?: () => void;
  actionText?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Belum ada soal',
  description = 'Tambahkan soal pertama untuk memulai game.',
  onAction,
  actionText = 'TAMBAH SOAL'
}) => {
  return (
    <div className="glass-panel rounded-2xl p-8 md:p-12 text-center flex flex-col items-center justify-center space-y-4 max-w-md mx-auto my-8">
      <div className="w-16 h-16 bg-chondro-surface border border-white/10 rounded-full flex items-center justify-center text-slate-400">
        <HelpCircle size={32} />
      </div>
      <h3 className="text-xl font-bold text-white">{title}</h3>
      <p className="text-sm text-slate-400 max-w-xs">{description}</p>
      {onAction && (
        <Button variant="primary" icon={<Plus size={18} />} onClick={onAction} className="mt-2">
          {actionText}
        </Button>
      )}
    </div>
  );
};
