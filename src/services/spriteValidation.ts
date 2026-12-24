import {
  ALL_ANIMATIONS,
  REQUIRED_ANIMATIONS,
  type AnimationKey,
  type SpriteAnimationConfig,
} from '../types/runner';

export interface ImageDimensionResult {
  width: number;
  height: number;
  previewUrl: string;
}

export interface SpriteValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function readImageDimensions(file: File): Promise<ImageDimensionResult> {
  return new Promise((resolve, reject) => {
    const allowed = ['image/png', 'image/webp', 'image/jpeg'];
    if (!allowed.includes(file.type)) {
      reject(new Error('Format file tidak valid. Gunakan PNG transparan (disarankan), WebP, atau JPG.'));
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth < 16 || img.naturalHeight < 16) {
        URL.revokeObjectURL(url);
        reject(new Error('Dimensi gambar terlalu kecil (minimal 16x16 px).'));
        return;
      }
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        previewUrl: url,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('File gambar rusak atau tidak dapat dibaca oleh browser.'));
    };
    img.src = url;
  });
}

/**
 * Suggests initial sprite sheet grid metadata from natural image dimensions.
 */
export function inferSpriteDefaults(
  imageWidth: number,
  imageHeight: number,
  animationKey: AnimationKey
): Pick<
  SpriteAnimationConfig,
  'frameWidth' | 'frameHeight' | 'columns' | 'rows' | 'totalFrames' | 'startFrame' | 'endFrame' | 'fps' | 'loop'
> {
  // Heuristic: if horizontal strip where width is multiple of height
  let columns = 1;
  let rows = 1;
  let frameWidth = imageWidth;
  let frameHeight = imageHeight;

  if (imageWidth > imageHeight && imageWidth % imageHeight === 0) {
    columns = Math.max(1, Math.round(imageWidth / imageHeight));
    rows = 1;
    frameWidth = imageHeight;
    frameHeight = imageHeight;
  } else if (imageWidth > imageHeight) {
    // Try dividing into 4 frames or square-ish approximation
    const guessCols = Math.max(1, Math.round(imageWidth / imageHeight));
    columns = guessCols;
    frameWidth = Math.floor(imageWidth / columns);
    frameHeight = imageHeight;
  }

  const totalFrames = Math.max(1, columns * rows);
  const fpsMap: Record<AnimationKey, number> = {
    idle: 8,
    run: 14,
    jump: 10,
    slide: 10,
    hurt: 10,
    death: 8,
  };
  const loopMap: Record<AnimationKey, boolean> = {
    idle: true,
    run: true,
    jump: false,
    slide: true,
    hurt: false,
    death: false,
  };

  return {
    frameWidth,
    frameHeight,
    columns,
    rows,
    totalFrames,
    startFrame: 0,
    endFrame: totalFrames - 1,
    fps: fpsMap[animationKey],
    loop: loopMap[animationKey],
  };
}

export function validateSpriteAnimationConfig(
  cfg: Partial<SpriteAnimationConfig> | undefined,
  animKey: AnimationKey
): SpriteValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const isRequired = REQUIRED_ANIMATIONS.includes(animKey);

  if (!cfg || !cfg.fileUrl) {
    if (isRequired) {
      errors.push(`Sprite sheet wajib "${animKey.toUpperCase()}" belum diupload.`);
    }
    return { valid: !isRequired, errors, warnings };
  }

  const imgW = Number(cfg.imageWidth || 0);
  const imgH = Number(cfg.imageHeight || 0);
  const fw = Number(cfg.frameWidth || 0);
  const fh = Number(cfg.frameHeight || 0);
  const cols = Number(cfg.columns || 0);
  const rows = Number(cfg.rows || 0);
  const total = Number(cfg.totalFrames || 0);
  const start = Number(cfg.startFrame ?? 0);
  const end = Number(cfg.endFrame ?? 0);
  const fps = Number(cfg.fps || 0);

  if (imgW <= 0 || imgH <= 0) {
    errors.push(`[${animKey}] Dimensi gambar sprite sheet tidak valid.`);
  }
  if (fw <= 0 || fh <= 0) {
    errors.push(`[${animKey}] Frame width dan frame height harus lebih dari 0.`);
  }
  if (cols < 1 || rows < 1) {
    errors.push(`[${animKey}] Jumlah columns dan rows minimal 1.`);
  }
  if (imgW > 0 && fw > 0 && cols * fw > imgW) {
    errors.push(
      `[${animKey}] Lebar grid (${cols} kolom × ${fw}px = ${cols * fw}px) melebihi lebar gambar (${imgW}px).`
    );
  }
  if (imgH > 0 && fh > 0 && rows * fh > imgH) {
    errors.push(
      `[${animKey}] Tinggi grid (${rows} baris × ${fh}px = ${rows * fh}px) melebihi tinggi gambar (${imgH}px).`
    );
  }
  if (total < 1) {
    errors.push(`[${animKey}] Total frame minimal 1 (disarankan multi-frame untuk sprite sheet).`);
  }
  if (total > cols * rows) {
    errors.push(`[${animKey}] Total frame (${total}) melebihi kapasitas grid (${cols * rows}).`);
  }
  if (start < 0 || end < start || end >= total) {
    errors.push(
      `[${animKey}] Rentang Start Frame (${start}) dan End Frame (${end}) harus antara 0 dan ${Math.max(0, total - 1)}.`
    );
  }
  if (fps < 1 || fps > 60) {
    errors.push(`[${animKey}] FPS harus antara 1 hingga 60.`);
  }
  if (isRequired && total < 2) {
    warnings.push(
      `[${animKey}] Terdeteksi hanya 1 frame. Pastikan file adalah sprite sheet multi-frame agar animasi bergerak halus.`
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function validateCharacterCompleteness(
  animations: Partial<Record<AnimationKey, SpriteAnimationConfig>>
): SpriteValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const key of REQUIRED_ANIMATIONS) {
    const res = validateSpriteAnimationConfig(animations[key], key);
    errors.push(...res.errors);
    warnings.push(...res.warnings);
  }

  for (const key of ALL_ANIMATIONS) {
    if (!REQUIRED_ANIMATIONS.includes(key) && animations[key]) {
      const res = validateSpriteAnimationConfig(animations[key], key);
      errors.push(...res.errors);
      warnings.push(...res.warnings);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
