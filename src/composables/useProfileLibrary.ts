import { computed, ref, type Ref } from 'vue';

import { useFavorites } from './useFavorites';

import { getCurrentUser, getFavoriteImages, getImagesByUser } from '@/services/api';
import type { Image } from '@/types/images';

interface UseProfileLibraryResult {
  creations: Ref<Image[]>;
  favoris: Ref<Image[]>;
  favoriteIds: Ref<string[]>;
  chargement: Ref<boolean>;
  totalImages: Ref<number>;
  totalFavoris: Ref<number>;
  charger: () => Promise<void>;
  basculer: (imageId: string) => Promise<boolean | null>;
}

export function useProfileLibrary(): UseProfileLibraryResult {
  const creations = ref<Image[]>([]);
  const favoris = ref<Image[]>([]);
  const chargement = ref(true);

  const { favoriteIds, charger: chargerFavoris, basculer: basculerFavori } = useFavorites({ auto: false });

  async function charger(): Promise<void> {
    const user = getCurrentUser();

    if (!user) {
      creations.value = [];
      favoris.value = [];
      favoriteIds.value = [];
      chargement.value = false;
      return;
    }

    chargement.value = true;

    try {
      const [imagesCreees, imagesFavorites] = await Promise.all([
        getImagesByUser(user.uid),
        getFavoriteImages(user.uid),
        chargerFavoris(),
      ]);

      creations.value = imagesCreees;
      favoris.value = imagesFavorites;
    } finally {
      chargement.value = false;
    }
  }

  async function basculer(imageId: string): Promise<boolean | null> {
    const estFavori = await basculerFavori(imageId);
    if (estFavori === null) return null;

    if (estFavori) {
      const image =
        creations.value.find((item) => item.id === imageId) ?? favoris.value.find((item) => item.id === imageId);

      if (image && !favoris.value.some((item) => item.id === imageId)) {
        favoris.value = [image, ...favoris.value].sort((a, b) => b.date - a.date);
      }
    } else {
      favoris.value = favoris.value.filter((item) => item.id !== imageId);
    }

    return estFavori;
  }

  return {
    creations,
    favoris,
    favoriteIds,
    chargement,
    totalImages: computed(() => creations.value.length),
    totalFavoris: computed(() => favoriteIds.value.length),
    charger,
    basculer,
  };
}
