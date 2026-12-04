export type ImageFrame = 'square' | 'portrait' | 'classic';

export interface ImageFrameOption {
  id: ImageFrame;
  label: string;
  shortLabel: string;
  ratio: number;
  css: string;
}

export const IMAGE_FRAMES: ImageFrameOption[] = [
  {
    id: 'square',
    label: 'Carré',
    shortLabel: '1:1',
    ratio: 1,
    css: '1 / 1',
  },
  {
    id: 'portrait',
    label: 'Portrait',
    shortLabel: '4:5',
    ratio: 4 / 5,
    css: '4 / 5',
  },
  {
    id: 'classic',
    label: 'Classique',
    shortLabel: '3:4',
    ratio: 3 / 4,
    css: '3 / 4',
  },
];

export const DEFAULT_IMAGE_FRAME: ImageFrame = 'square';

const DEFAULT_FRAME = IMAGE_FRAMES[0];

export function getImageFrame(frame?: ImageFrame | null): ImageFrameOption {
  return IMAGE_FRAMES.find((option) => option.id === frame) ?? DEFAULT_FRAME;
}

export function getFrameRatio(frame?: ImageFrame | null): number {
  return getImageFrame(frame).ratio;
}

export function getFrameCss(frame?: ImageFrame | null): string {
  return getImageFrame(frame).css;
}
