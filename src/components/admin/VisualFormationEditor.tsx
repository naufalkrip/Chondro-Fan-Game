import React, { useState, useEffect } from 'react';
import { Formation, FormationPosition, Player } from '../../types/game';
import { playerService } from '../../services/playerService';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { Save, Plus, Trash2, CheckCircle2 } from 'lucide-react';

interface VisualFormationEditorProps {
  initialFormation?: Formation | null;
  onSave: (formation: Omit<Formation, 'id'> | Formation) => void;
  onCancel: () => void;
}

export const VisualFormationEditor: React.FC<VisualFormationEditorProps> = ({
  initialFormation,
  onSave,
  onCancel
}) => {
  const [name, setName] = useState<string>(initialFormation?.name || '');
  const [description, setDescription] = useState<string>(initialFormation?.description || '');
  const [active, setActive] = useState<boolean>(initialFormation ? initialFormation.active : true);
  const [positions, setPositions] = useState<FormationPosition[]>(initialFormation?.positions || []);

  const [availablePlayers, setAvailablePlayers] = useState<Player[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  useEffect(() => {
    playerService.getActivePlayers().then(setAvailablePlayers);
  }, []);

  const handleAddSlot = () => {
    const newSlotId = `pos_${Date.now()}`;
    const newPosition: FormationPosition = {
      id: newSlotId,
      slotName: `Posisi ${positions.length + 1}`,
      x: Math.floor(positions.length / 3),
      y: (positions.length % 3) * 2,
      requiredPlayerId: availablePlayers[0]?.id || ''
    };
    setPositions([...positions, newPosition]);
  };

  const handleRemoveSlot = (id: string) => {
    setPositions(positions.filter(p => p.id !== id));
    if (selectedSlot === id) setSelectedSlot(null);
  };

  const handleUpdateSlot = (id: string, updates: Partial<FormationPosition>) => {
    setPositions(positions.map(p => (p.id === id ? { ...p, ...updates } : p)));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (initialFormation) {
      onSave({
        ...initialFormation,
        name,
        description,
        active,
        positions
      });
    } else {
      onSave({
        name,
        description,
        active,
        positions
      });
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="NAMA FORMASI"
          placeholder="contoh: Formasi Piramida V-Shape"
          value={name}
          onChange={e => setName(e.target.value)}
          required
        />
        <Input
          label="DESKRIPSI FORMASI"
          placeholder="contoh: Formasi serang pembuka display..."
          value={description}
          onChange={e => setDescription(e.target.value)}
          required
        />
      </div>

      {/* Visual Canvas Board */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase font-extrabold tracking-wider text-slate-300">
            VISUAL CANVAS EDITOR ({positions.length} POSISI SLOT)
          </span>
          <Button type="button" variant="secondary" size="sm" icon={<Plus size={16} />} onClick={handleAddSlot}>
            Tambah Posisi Slot
          </Button>
        </div>

        <div className="relative w-full aspect-[4/3] max-h-[300px] bg-slate-950 border-2 border-chondro-red/40 rounded-3xl p-4 flex flex-col justify-between overflow-hidden">
          <div className="text-center">
            <span className="px-3 py-1 bg-chondro-red/20 text-chondro-red text-[10px] font-black rounded-full uppercase tracking-widest">
              PODIUM DEPAN
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 my-auto max-w-md mx-auto w-full">
            {positions.map((pos, idx) => {
              const assignedPlayer = availablePlayers.find(p => p.id === pos.requiredPlayerId);
              const isSelected = selectedSlot === pos.id;

              return (
                <div
                  key={pos.id}
                  onClick={() => setSelectedSlot(pos.id)}
                  className={`h-20 rounded-xl border-2 p-1.5 flex flex-col items-center justify-center cursor-pointer transition-all text-center ${
                    isSelected ? 'bg-chondro-red/30 border-chondro-gold ring-2 ring-chondro-gold' : 'bg-chondro-surface border-white/20'
                  }`}
                >
                  <span className="text-[10px] font-extrabold text-chondro-red">#{idx + 1}</span>
                  <span className="text-[10px] font-bold text-white truncate max-w-[60px]">{pos.slotName}</span>
                  <span className="text-[8px] text-slate-400 truncate max-w-[60px]">{assignedPlayer?.name || 'Pemain?'}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Slot Configuration List */}
      <div className="space-y-3">
        <span className="text-xs uppercase font-extrabold tracking-wider text-slate-300 block">KONFIGURASI TIAP POSISI:</span>
        {positions.map((pos, idx) => (
          <div key={pos.id} className="p-3 bg-chondro-surface border border-white/10 rounded-2xl flex flex-col sm:flex-row items-center gap-3">
            <span className="w-7 h-7 rounded-xl bg-chondro-dark text-chondro-gold font-black text-xs flex items-center justify-center flex-shrink-0">
              #{idx + 1}
            </span>

            <input
              type="text"
              className="flex-1 bg-chondro-card border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white outline-none"
              value={pos.slotName}
              onChange={e => handleUpdateSlot(pos.id, { slotName: e.target.value })}
              placeholder="Nama Slot Posisi"
            />

            <select
              className="flex-1 bg-chondro-card border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white outline-none"
              value={pos.requiredPlayerId}
              onChange={e => handleUpdateSlot(pos.id, { requiredPlayerId: e.target.value })}
            >
              {availablePlayers.map(p => (
                <option key={p.id} value={p.id} className="bg-chondro-card text-white">
                  {p.name} ({p.section})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => handleRemoveSlot(pos.id)}
              className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4 border-t border-white/10">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Batal
        </Button>
        <Button type="submit" variant="gold" icon={<Save size={18} />} className="flex-1">
          Simpan Formasi
        </Button>
      </div>
    </form>
  );
};
