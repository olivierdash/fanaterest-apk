import { onIonViewWillEnter } from '@ionic/vue';
import { ref, type Ref } from 'vue';

import { useRefresher } from './useRefresher';

import type { Image } from '@/types/images';

interface UseImagesOptions {
  auto?: boolean;
  initialLoading?: boolean;
}

interface UseImagesResult {
  images: Ref<Image[]>;
  chargement: Ref<boolean>;
  charger: () => Promise<Image[]>;
  actualiser: (event: CustomEvent) => Promise<void>;
}

export function useImages(
  loader: () => Promise<Image[]>,
  { auto = true, initialLoading = true }: UseImagesOptions = {},
): UseImagesResult {
  const images = ref<Image[]>([]);
  const chargement = ref(initialLoading);

  async function charger(): Promise<Image[]> {
    chargement.value = true;
    try {
      images.value = await loader();
      return images.value;
    } finally {
      chargement.value = false;
    }
  }

  // Une page Ionic reste en cache : on recharge donc les données à chaque entrée.
  if (auto) {
    onIonViewWillEnter(charger);
  }

  return {
    images,
    chargement,
    charger,
    actualiser: useRefresher(charger),
  };
}
