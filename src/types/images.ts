export interface Image {
  id: string;
  imageUrl: string;
  titre: string;
  userId: string;
  description?: string;
  isFavorite?: boolean;
  auteur: string;
  date: number;
}
