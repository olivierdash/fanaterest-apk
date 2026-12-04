import { onIonViewWillEnter } from '@ionic/vue';
import { ref, type Ref } from 'vue';

import { getCurrentUser, getUserFavoriteIds, toggleFavorite } from '@/services/api';
import { notify } from '@/utils/notify';

interface UseFavoritesOptions {
  auto?: boolean;
}

interface UseFavoritesResult {
  favoriteIds: Ref<string[]>;
  chargement: Ref<boolean>;
  charger: () => Promise<string[]>;
  estFavorite: (imageId: string) => boolean;
  basculer: (imageId: string) => Promise<boolean | null>;
}

export function useFavorites({ auto = true }: UseFavoritesOptions = {}): UseFavoritesResult {
  const favoriteIds = ref<string[]>([]);
  const chargement = ref(false);

  async function charger(): Promise<string[]> {
    const user = getCurrentUser();
    if (!user) {
      favoriteIds.value = [];
      return [];
    }

    chargement.value = true;
    try {
      favoriteIds.value = [...new Set(await getUserFavoriteIds(user.uid))];
      return favoriteIds.value;
    } finally {
      chargement.value = false;
    }
  }

  function estFavorite(imageId: string): boolean {
    return favoriteIds.value.includes(imageId);
  }

  async function basculer(imageId: string): Promise<boolean | null> {
    const user = getCurrentUser();
    if (!user) {
      await notify('Connectez-vous pour gérer vos favoris', { color: 'danger' });
      return null;
    }

    try {
      const isFavorite = await toggleFavorite(user.uid, imageId);

      favoriteIds.value = isFavorite
        ? [...new Set([...favoriteIds.value, imageId])]
        : favoriteIds.value.filter((id) => id !== imageId);

      return isFavorite;
    } catch (error) {
      console.error('Error toggling favorite:', error);
      await notify('Impossible de mettre à jour les favoris', { color: 'danger' });
      return null;
    }
  }

  if (auto) {
    onIonViewWillEnter(charger);
  }

  return {
    favoriteIds,
    chargement,
    charger,
    estFavorite,
    basculer,
  };
}
