import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import type { SpriteAnimationConfig } from '../../types/runner';

interface SpriteAnimationPreviewProps {
  config?: Partial<SpriteAnimationConfig>;
  canvasSize?: number;
  showControls?: boolean;
  onFpsChange?: (fps: number) => void;
  className?: string;
}

export const SpriteAnimationPreview: React.FC<SpriteAnimationPreviewProps> = ({
  config,
  canvasSize = 148,
  showControls = true,
  onFpsChange,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentFrame, setCurrentFrame] = useState(config?.startFrame ?? 0);

  const startFrame = Math.max(0, config?.startFrame ?? 0);
  const endFrame = Math.max(startFrame, config?.endFrame ?? Math.max(0, (config?.totalFrames ?? 1) - 1));
  const fps = Math.min(60, Math.max(1, config?.fps ?? 12));
  const columns = Math.max(1, config?.columns ?? 1);
  const frameWidth = Math.max(1, config?.frameWidth ?? 64);
  const frameHeight = Math.max(1, config?.frameHeight ?? 64);
  const scale = config?.scale ?? 1;
  const offsetX = config?.offsetX ?? 0;
  const offsetY = config?.offsetY ?? 0;
  const loop = config?.loop ?? true;

  useEffect(() => {
    setLoaded(false);
    setCurrentFrame(startFrame);
    if (!config?.fileUrl) {
      imgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgRef.current = img;
      setLoaded(true);
    };
    img.onerror = () => {
      imgRef.current = null;
      setLoaded(false);
    };
    img.src = config.fileUrl;
  }, [config?.fileUrl, startFrame]);

  // Frame ticker
  useEffect(() => {
    if (!isPlaying || !loaded) return;
    const intervalMs = Math.max(16, Math.round(1000 / fps));
    const id = window.setInterval(() => {
      setCurrentFrame((prev) => {
        if (prev >= endFrame) {
          return loop ? startFrame : endFrame;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isPlaying, loaded, fps, startFrame, endFrame, loop]);

  // Draw current frame onto HTML5 canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle checkerboard so transparent PNG edges are clearly visible
    const cell = 12;
    for (let y = 0; y < canvas.height; y += cell) {
      for (let x = 0; x < canvas.width; x += cell) {
        ctx.fillStyle = ((x / cell + y / cell) | 0) % 2 === 0 ? '#f8fafc' : '#e2e8f0';
        ctx.fillRect(x, y, cell, cell);
      }
    }

    const img = imgRef.current;
    if (!img || !loaded) return;

    const frameIdx = Math.min(Math.max(currentFrame, startFrame), endFrame);
    const col = frameIdx % columns;
    const row = Math.floor(frameIdx / columns);
    const sx = col * frameWidth;
    const sy = row * frameHeight;

    if (sx + frameWidth > img.naturalWidth || sy + frameHeight > img.naturalHeight) {
      return;
    }

    const fitScale = Math.min((canvas.width * 0.8) / frameWidth, (canvas.height * 0.8) / frameHeight) * scale;
    const dw = frameWidth * fitScale;
    const dh = frameHeight * fitScale;
    const dx = (canvas.width - dw) / 2 + offsetX;
    const dy = (canvas.height - dh) / 2 + offsetY;

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, sx, sy, frameWidth, frameHeight, dx, dy, dw, dh);
  }, [loaded, currentFrame, startFrame, endFrame, columns, frameWidth, frameHeight, scale, offsetX, offsetY]);

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <div className="relative rounded-2xl overflow-hidden border-2 border-slate-300 shadow-inner bg-slate-100">
        <canvas ref={canvasRef} width={canvasSize} height={canvasSize} className="block" />
        <div className="absolute bottom-1.5 right-1.5 bg-slate-900/75 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
          F {currentFrame}/{endFrame}
        </div>
      </div>

      {showControls && (
        <div className="w-full flex flex-col gap-1.5">
          <div className="flex items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setCurrentFrame((f) => (f <= startFrame ? endFrame : f - 1));
              }}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300"
              title="Frame Sebelumnya"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-amber-950 font-extrabold text-xs flex items-center gap-1 shadow-sm"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setCurrentFrame((f) => (f >= endFrame ? startFrame : f + 1));
              }}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300"
              title="Frame Berikutnya"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>

          {onFpsChange && (
            <div className="flex items-center gap-2 px-1">
              <span className="text-[11px] font-bold text-slate-600 shrink-0">FPS: {fps}</span>
              <input
                type="range"
                min={1}
                max={30}
                value={fps}
                onChange={(e) => onFpsChange(Number(e.target.value))}
                className="w-full accent-amber-500 h-1.5"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
