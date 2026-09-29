import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { User, Play } from 'lucide-react';

interface NameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void;
}

export const NameModal: React.FC<NameModalProps> = ({
  isOpen,
  onClose,
  onSubmit
}) => {
  const [name, setName] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Masukkan nama kamu untuk masuk leaderboard!');
      return;
    }
    setError('');
    onSubmit(name.trim());
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="SIAPA KAMU?" maxWidth="sm">
      <form onSubmit={handleSubmit} className="space-y-5 text-center">
        <p className="text-xs text-slate-300">
          Tuliskan namamu sebelum memulai tantangan fan game MB Chondro. Namamu akan ditampilkan di Leaderboard Global!
        </p>

        <Input
          label="NAMA PEMAIN"
          placeholder="Masukkan nama kamu..."
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError('');
          }}
          icon={<User size={18} />}
          error={error}
          autoFocus
          maxLength={25}
        />

        <div className="pt-2 flex gap-3">
          <Button variant="ghost" className="flex-1" onClick={onClose} type="button">
            Batal
          </Button>
          <Button variant="gold" size="lg" icon={<Play size={18} />} className="flex-[2] shadow-xl" type="submit">
            MULAI GAME
          </Button>
        </div>
      </form>
    </Modal>
  );
};
