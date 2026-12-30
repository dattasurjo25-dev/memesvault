export const ACCEPTED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
] as const;

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (matches Supabase Storage bucket limit)

export interface ProcessedUpload {
  dataUrl: string;
  thumbDataUrl: string;
  width: number;
  height: number;
  strippedMetadata: boolean;
  originalBytes: number;
  optimisedBytes: number;
}

export function validateMemeFile(file: File): string | null {
  if (!ACCEPTED_MIME_TYPES.includes(file.type as (typeof ACCEPTED_MIME_TYPES)[number])) {
    return 'Use a PNG, JPEG, WebP, or GIF image.';
  }
  if (file.size === 0) {
    return 'This file is empty.';
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'File is larger than 5 MB. Compress or trim it before uploading.';
  }
  return null;
}

/**
 * Verifies the real file signature (magic bytes) so disguised scripts, HTML,
 * SVG, or executables renamed to .png/.jpg are rejected.
 */
export async function verifyImageMagicBytes(file: File): Promise<boolean> {
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (header.length < 4) return false;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47;
  // JPEG: FF D8 FF
  const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  // GIF: 47 49 46 38 ("GIF8")
  const isGif =
    header[0] === 0x47 &&
    header[1] === 0x49 &&
    header[2] === 0x46 &&
    header[3] === 0x38;
  // WebP: RIFF....WEBP
  const isWebp =
    header.length >= 12 &&
    header[0] === 0x52 &&
    header[1] === 0x49 &&
    header[2] === 0x46 &&
    header[3] === 0x46 &&
    header[8] === 0x57 &&
    header[9] === 0x45 &&
    header[10] === 0x42 &&
    header[11] === 0x50;

  return isPng || isJpeg || isGif || isWebp;
}

/**
 * Strips EXIF/ICC metadata by re-encoding static images onto an HTML5 canvas,
 * and generates a responsive thumbnail width (max 900px) while keeping GIFs animated.
 */
export async function processMemeImage(file: File): Promise<ProcessedUpload> {
  const originalBytes = file.size;

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read this file.'));
    reader.readAsDataURL(file);
  });

  const dims = await new Promise<{ w: number; h: number; img: HTMLImageElement }>(
    (resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ w: img.naturalWidth || 800, h: img.naturalHeight || 800, img });
      img.onerror = () => reject(new Error('Image appears corrupted or unreadable.'));
      img.src = rawDataUrl;
    }
  );

  // Preserve animated GIFs directly while reporting dimensions
  if (file.type === 'image/gif') {
    return {
      dataUrl: rawDataUrl,
      thumbDataUrl: rawDataUrl,
      width: dims.w,
      height: dims.h,
      strippedMetadata: false,
      originalBytes,
      optimisedBytes: originalBytes,
    };
  }

  const maxDim = 1400;
  const scale = Math.min(1, maxDim / Math.max(dims.w, dims.h));
  const outW = Math.max(1, Math.round(dims.w * scale));
  const outH = Math.max(1, Math.round(dims.h * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      dataUrl: rawDataUrl,
      thumbDataUrl: rawDataUrl,
      width: dims.w,
      height: dims.h,
      strippedMetadata: false,
      originalBytes,
      optimisedBytes: originalBytes,
    };
  }
  ctx.drawImage(dims.img, 0, 0, outW, outH);
  const outMime = file.type === 'image/png' ? 'image/png' : 'image/webp';
  const dataUrl = canvas.toDataURL(outMime, 0.9);

  // Generate 640px thumbnail preview
  const thumbScale = Math.min(1, 640 / outW);
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = Math.max(1, Math.round(outW * thumbScale));
  thumbCanvas.height = Math.max(1, Math.round(outH * thumbScale));
  const tCtx = thumbCanvas.getContext('2d');
  if (tCtx) {
    tCtx.drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
  }
  const thumbDataUrl = tCtx ? thumbCanvas.toDataURL(outMime, 0.82) : dataUrl;

  const approxBytes = Math.round((dataUrl.length * 3) / 4);

  return {
    dataUrl,
    thumbDataUrl,
    width: outW,
    height: outH,
    strippedMetadata: true,
    originalBytes,
    optimisedBytes: approxBytes,
  };
}
