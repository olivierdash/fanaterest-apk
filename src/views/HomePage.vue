<template>
  <ion-page>
    <ion-content class="home-content">
      <ion-refresher slot="fixed" @ionRefresh="actualiser">
        <ion-refresher-content />
      </ion-refresher>

      <EmptyState v-if="chargement && images.length === 0" loading />
      <EmptyState v-else-if="images.length === 0" :icon="imagesOutline" message="Aucune photo pour le moment" />
      <ImageGrid
        v-else
        :images="images"
        :favorite-ids="favoriteIds"
        @select="ouvrirFiche"
        @toggle-favorite="basculer"
      />

      <ion-fab slot="fixed" vertical="bottom" horizontal="end" class="home-fab">
        <ion-fab-button aria-label="Ajouter une photo" @click="ouvrirUpload">
          <ion-icon :icon="add" />
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonFab, IonFabButton, IonIcon, IonPage, IonRefresher, IonRefresherContent } from '@ionic/vue';
import { add, imagesOutline } from 'ionicons/icons';
import { useRouter } from 'vue-router';

import EmptyState from '@/components/EmptyState.vue';
import ImageGrid from '@/components/ImageGrid.vue';
import { useFavorites } from '@/composables/useFavorites';
import { useImages } from '@/composables/useImages';
import { useRefresher } from '@/composables/useRefresher';
import { getImages } from '@/services/api';

const router = useRouter();

const { images, chargement, charger } = useImages(getImages);
const { favoriteIds, charger: chargerFavoris, basculer } = useFavorites();

const actualiser = useRefresher(async () => {
  await Promise.all([charger(), chargerFavoris()]);
});

function ouvrirFiche(id: string) {
  router.push({ name: 'Detail', params: { id } });
}

function ouvrirUpload() {
  router.push({ name: 'Upload' });
}
</script>

<style scoped>
.home-content {
  --background: var(--app-bg);
  --padding-top: calc(8px + env(safe-area-inset-top));
}

.home-fab {
  right: max(20px, calc((100vw - var(--app-max-width)) / 2 + 20px));
  bottom: 24px;
  margin: 0;
}

.home-fab ion-fab-button {
  width: 56px;
  height: 56px;
  --background: var(--app-primary);
  --background-activated: var(--ion-color-primary-shade);
  --box-shadow: var(--app-shadow-fab);
  --color: var(--ion-color-primary-contrast);
}

.home-fab ion-icon {
  font-size: 28px;
}
</style>
