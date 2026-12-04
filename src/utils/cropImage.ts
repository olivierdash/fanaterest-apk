export interface CropViewport {
  width: number;
  height: number;
}

export interface CropTransform {
  offsetX: number;
  offsetY: number;
  zoom: number;
}

export interface CoverLayout {
  baseScale: number;
  scale: number;
  width: number;
  height: number;
  maxOffsetX: number;
  maxOffsetY: number;
}

export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

const MAX_OUTPUT_EDGE = 1600;

export function getCoverLayout(
  sourceWidth: number,
  sourceHeight: number,
  viewport: CropViewport,
  zoom = 1,
): CoverLayout {
  const width = Math.max(1, sourceWidth);
  const height = Math.max(1, sourceHeight);
  const viewportWidth = Math.max(1, viewport.width);
  const viewportHeight = Math.max(1, viewport.height);
  const safeZoom = Math.max(1, zoom);

  const baseScale = Math.max(viewportWidth / width, viewportHeight / height);
  const scale = baseScale * safeZoom;
  const imageWidth = width * scale;
  const imageHeight = height * scale;

  return {
    baseScale,
    scale,
    width: imageWidth,
    height: imageHeight,
    maxOffsetX: Math.max(0, (imageWidth - viewportWidth) / 2),
    maxOffsetY: Math.max(0, (imageHeight - viewportHeight) / 2),
  };
}

export function clampOffset(offset: number, maxOffset: number): number {
  return Math.min(maxOffset, Math.max(-maxOffset, offset));
}

export function getCropRect(
  sourceWidth: number,
  sourceHeight: number,
  viewport: CropViewport,
  transform: CropTransform,
): CropRect {
  const layout = getCoverLayout(sourceWidth, sourceHeight, viewport, transform.zoom);
  const offsetX = clampOffset(transform.offsetX, layout.maxOffsetX);
  const offsetY = clampOffset(transform.offsetY, layout.maxOffsetY);

  const sw = viewport.width / layout.scale;
  const sh = viewport.height / layout.scale;
  const maxSx = Math.max(0, sourceWidth - sw);
  const maxSy = Math.max(0, sourceHeight - sh);

  const sx = Math.min(maxSx, Math.max(0, (sourceWidth - sw) / 2 - offsetX / layout.scale));
  const sy = Math.min(maxSy, Math.max(0, (sourceHeight - sh) / 2 - offsetY / layout.scale));

  return { sx, sy, sw, sh };
}

export function getOutputSize(
  width: number,
  height: number,
  maxEdge = MAX_OUTPUT_EDGE,
): { width: number; height: number } {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const ratio = Math.min(1, maxEdge / Math.max(safeWidth, safeHeight));

  return {
    width: Math.max(1, Math.round(safeWidth * ratio)),
    height: Math.max(1, Math.round(safeHeight * ratio)),
  };
}

export function loadImageElement(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Impossible de charger l'image"));
    image.src = source;
  });
}

export async function cropImageToFile(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  viewport: CropViewport,
  transform: CropTransform,
): Promise<File> {
  const rect = getCropRect(sourceWidth, sourceHeight, viewport, transform);
  const output = getOutputSize(rect.sw, rect.sh);
  const canvas = document.createElement('canvas');
  canvas.width = output.width;
  canvas.height = output.height;

  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Impossible de préparer le recadrage');
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, output.width, output.height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', 0.9);
  });

  if (!blob) {
    throw new Error("Impossible de générer l'image recadrée");
  }

  return new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
}
