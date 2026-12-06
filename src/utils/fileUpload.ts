/**
 * Client-side image upload validation and optimization utilities.
 *
 * Security note: client-side magic-bytes verification and size checks provide
 * fast user feedback and ergonomics, while real security enforcement lives on
 * the Supabase Storage bucket (`campus-media`: allowed_mime_types = JPEG/PNG/WebP,
 * file_size_limit = 5 MiB, RLS restricted to authenticated staff).
 */

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MiB
export const MAX_IMAGE_DIMENSION = 1920;

export type AllowedImageMime = 'image/jpeg' | 'image/png' | 'image/webp';

export interface ValidatedImageResult {
  blob: Blob;
  mime: AllowedImageMime;
  width: number;
  height: number;
  extension: 'webp' | 'jpg' | 'png';
  sanitizedFilename: string;
}

/**
 * Inspects file header magic bytes to reject SVG, HTML, executables, or renamed files.
 */
export async function detectImageMimeFromMagicBytes(file: Blob): Promise<AllowedImageMime | null> {
  const slice = file.slice(0, 16);
  const buf = new Uint8Array(await slice.arrayBuffer());
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WebP: RIFF .... WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

function sanitizeBaseFilename(name: string): string {
  const withoutExt = name.replace(/\.[^.]+$/, '');
  const slug = withoutExt
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  return slug || 'campus-image';
}

function loadBitmapOrImage(file: Blob): Promise<{ width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Image corrompue ou illisible par le navigateur.'));
    };
    img.src = objectUrl;
  });
}

/**
 * Validates magic bytes + size, resizes down to max 1920px, and encodes to WebP (quality 0.85).
 */
export async function validateAndOptimizeImage(file: File): Promise<ValidatedImageResult> {
  if (file.size === 0) {
    throw new Error('Le fichier sélectionné est vide.');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Le fichier dépasse la limite autorisée de 5 Mo.');
  }

  const detectedMime = await detectImageMimeFromMagicBytes(file);
  if (!detectedMime) {
    throw new Error(
      'Format non autorisé. Seules les images réelles JPEG, PNG ou WebP sont acceptées (SVG interdit).'
    );
  }

  const loaded = await loadBitmapOrImage(file);
  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(loaded.width, loaded.height));
  const targetWidth = Math.max(1, Math.round(loaded.width * scale));
  const targetHeight = Math.max(1, Math.round(loaded.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Impossible d’initialiser le traitement graphique du navigateur.');
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  loaded.draw(ctx, targetWidth, targetHeight);

  const webpBlob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', 0.85)
  );

  const baseName = sanitizeBaseFilename(file.name);

  if (webpBlob && webpBlob.type === 'image/webp' && webpBlob.size <= MAX_IMAGE_BYTES) {
    return {
      blob: webpBlob,
      mime: 'image/webp',
      width: targetWidth,
      height: targetHeight,
      extension: 'webp',
      sanitizedFilename: `${baseName}.webp`,
    };
  }

  // Fallback to JPEG if browser cannot encode WebP
  const jpegBlob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.86)
  );
  if (!jpegBlob || jpegBlob.size > MAX_IMAGE_BYTES) {
    throw new Error('Impossible d’optimiser l’image sous la limite de 5 Mo.');
  }

  return {
    blob: jpegBlob,
    mime: 'image/jpeg',
    width: targetWidth,
    height: targetHeight,
    extension: 'jpg',
    sanitizedFilename: `${baseName}.jpg`,
  };
}
