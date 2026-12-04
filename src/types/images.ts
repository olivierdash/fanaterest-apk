import type { ImageFrame } from '@/constants/imageFrames';

export interface Image {
  id: string;
  imageUrl: string;
  titre: string;
  userId: string;
  description?: string;
  isFavorite?: boolean;
  auteur: string;
  date: number;
  frame?: ImageFrame;
}

export interface ImageForm {
  title: string;
  description: string;
  image: File | null;
  frame: ImageFrame;
}
