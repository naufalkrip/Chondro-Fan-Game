import React from 'react';

/**
 * MascotHero component
 * Preserves the central visual focus for the boy mascot conductor,
 * MB Chondro Wonopringgo gate backdrop, and 3D Chondro Adventure logo.
 * Ensures the hero illustration has generous vertical space without UI overlap.
 */
export const MascotHero: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="flex-1 w-full flex flex-col items-center justify-center relative pointer-events-none select-none min-h-[42vh] max-h-[56vh]"
    >
      {/* Decorative ambient subtle glow behind the mascot/logo center */}
      <div className="w-52 h-52 rounded-full bg-amber-400/10 blur-2xl absolute pointer-events-none" />
    </div>
  );
};

