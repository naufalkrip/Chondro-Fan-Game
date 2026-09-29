import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Formation, Player } from '../../types/game';
import { PlayerToken } from './PlayerToken';
import { Button } from '../common/Button';
import { Check, RotateCcw, Sparkles } from 'lucide-react';
import { playerService } from '../../services/playerService';
import { formationService } from '../../services/formationService';

interface FormationBoardProps {
  formationId?: string;
  onSubmit: (scorePoints: number, isPerfect: boolean) => void;
  disabled?: boolean;
}

export const FormationBoard: React.FC<FormationBoardProps> = ({
  formationId,
  onSubmit,
  disabled = false
}) => {
  const [formation, setFormation] = useState<Formation | null>(null);
  const [availablePlayers, setAvailablePlayers] = useState<Player[]>([]);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  // Map of slotId -> playerId
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [validationResult, setValidationResult] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      const players = await playerService.getActivePlayers();
      setAvailablePlayers(players);

      let form: Formation | undefined;
      if (formationId) {
        form = await formationService.getFormationById(formationId);
      }
      if (!form) {
        const all = await formationService.getActiveFormations();
        form = all[0];
      }
      setFormation(form || null);
    };
    init();
  }, [formationId]);

  if (!formation) {
    return <div className="p-8 text-center text-slate-400">Memuat papan formasi...</div>;
  }

  // Handle slot tap/click
  const handleSlotClick = (slotId: string) => {
    if (disabled) return;

    if (placements[slotId]) {
      // Unplace player
      const next = { ...placements };
      delete next[slotId];
      setPlacements(next);
      return;
    }

    if (selectedPlayerId) {
      setPlacements(prev => ({ ...prev, [slotId]: selectedPlayerId }));
      setSelectedPlayerId(null);
    }
  };

  const handleReset = () => {
    setPlacements({});
    setSelectedPlayerId(null);
    setValidationResult(null);
  };

  const handleCheckFormation = () => {
    let correctCount = 0;
    const totalSlots = formation.positions.length;

    formation.positions.forEach(pos => {
      if (placements[pos.id] === pos.requiredPlayerId) {
        correctCount++;
      }
    });

    const accuracyRatio = totalSlots > 0 ? correctCount / totalSlots : 0;
    let earnedPoints = Math.round(250 * accuracyRatio);
    let message = "";

    if (accuracyRatio === 1) {
      message = "PERFECT FORMATION! 🔥";
      earnedPoints += 50; // Perfect bonus
    } else if (accuracyRatio >= 0.7) {
      message = "GREAT FORMATION! ⭐";
    } else {
      message = "NICE TRY! 👍";
    }

    setValidationResult(message);

    setTimeout(() => {
      onSubmit(earnedPoints, accuracyRatio === 1);
    }, 1200);
  };

  const isComplete = formation.positions.length > 0 && Object.keys(placements).length === formation.positions.length;

  return (
    <div className="w-full space-y-6">
      {/* Header Info */}
      <div className="text-center space-y-1">
        <h3 className="text-xl md:text-2xl font-black text-white">{formation.name}</h3>
        <p className="text-xs text-slate-300 max-w-lg mx-auto">{formation.description}</p>
      </div>

      {/* Grid Canvas Board */}
      <div className="relative w-full aspect-[4/3] max-h-[360px] bg-gradient-to-b from-[#0e1626] to-[#070b14] border-2 border-chondro-red/40 rounded-3xl p-4 md:p-6 shadow-2xl shadow-chondro-red/10 overflow-hidden flex flex-col justify-between">
        {/* Field Lines */}
        <div className="absolute inset-0 pointer-events-none opacity-20 border-2 border-dashed border-white/40 m-4 rounded-2xl flex items-center justify-center">
          <div className="w-32 h-32 border-2 border-white/40 rounded-full" />
        </div>

        {/* Podium Line */}
        <div className="text-center">
          <span className="px-3 py-1 bg-chondro-red/20 border border-chondro-red/40 text-chondro-red text-[10px] font-extrabold rounded-full tracking-widest uppercase">
            ▲ PODIUM FIELD COMMANDER ▲
          </span>
        </div>

        {/* Position Slots Grid Layout */}
        <div className="grid grid-cols-5 gap-2 md:gap-4 my-auto relative z-10 max-w-md mx-auto w-full">
          {formation.positions.map(pos => {
            const placedPlayerId = placements[pos.id];
            const placedPlayer = availablePlayers.find(p => p.id === placedPlayerId);
            const isCorrectSlot = validationResult && placedPlayerId === pos.requiredPlayerId;

            return (
              <motion.button
                key={pos.id}
                whileHover={{ scale: disabled ? 1 : 1.05 }}
                whileTap={{ scale: disabled ? 1 : 0.95 }}
                onClick={() => handleSlotClick(pos.id)}
                disabled={disabled}
                className={`relative h-20 md:h-24 rounded-2xl border-2 flex flex-col items-center justify-center p-1.5 transition-all ${
                  placedPlayer
                    ? isCorrectSlot
                      ? 'bg-emerald-950/80 border-emerald-400 text-emerald-100 shadow-lg shadow-emerald-500/20'
                      : 'bg-chondro-card border-chondro-gold text-white shadow-lg'
                    : selectedPlayerId
                    ? 'bg-chondro-red/10 border-chondro-red/60 border-dashed animate-pulse'
                    : 'bg-white/5 border-white/20 border-dashed hover:border-white/50 text-slate-400'
                }`}
              >
                {placedPlayer ? (
                  <div className="flex flex-col items-center text-center">
                    <img src={placedPlayer.photo} alt={placedPlayer.name} className="w-8 h-8 rounded-full border border-white/30 object-cover" />
                    <span className="text-[10px] font-bold text-white truncate max-w-[65px] mt-1">{placedPlayer.name.split(' ')[0]}</span>
                    <span className="text-[8px] text-slate-400">{placedPlayer.section}</span>
                  </div>
                ) : (
                  <div className="text-center p-1">
                    <span className="text-[16px] block">○</span>
                    <span className="text-[9px] font-semibold text-slate-400 line-clamp-2">{pos.slotName}</span>
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Validation Overlay Banner */}
        {validationResult && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center space-y-2"
          >
            <Sparkles size={40} className="text-chondro-gold animate-bounce" />
            <h3 className="text-2xl md:text-3xl font-black text-amber-300 drop-shadow-[0_0_15px_rgba(255,184,0,0.8)]">
              {validationResult}
            </h3>
          </motion.div>
        )}
      </div>

      {/* Available Player Tokens Dock */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs uppercase font-extrabold tracking-wider text-slate-300">
            {selectedPlayerId ? 'TAP POSISI SLOT DI ATAS UNTUK MENEMPATKAN' : 'PILIH PEMAIN:'}
          </span>
          {Object.keys(placements).length > 0 && !disabled && (
            <button
              onClick={handleReset}
              className="text-xs font-bold text-red-400 hover:text-red-300 flex items-center gap-1"
            >
              <RotateCcw size={13} />
              Reset Posisi
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5 p-3 bg-chondro-card/60 border border-white/10 rounded-2xl">
          {availablePlayers.map(player => {
            const isPlaced = Object.values(placements).includes(player.id);
            const isSelected = selectedPlayerId === player.id;

            return (
              <PlayerToken
                key={player.id}
                player={player}
                isSelected={isSelected}
                isPlaced={isPlaced}
                onClick={() => {
                  if (isSelected) setSelectedPlayerId(null);
                  else setSelectedPlayerId(player.id);
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Action Button */}
      <div className="flex justify-center pt-2">
        <Button
          variant="gold"
          size="lg"
          icon={<Check size={20} />}
          onClick={handleCheckFormation}
          disabled={!isComplete || disabled}
          className="w-full md:w-auto shadow-xl"
        >
          CEK FORMASI
        </Button>
      </div>
    </div>
  );
};
