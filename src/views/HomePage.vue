<template>
  <ion-page>
    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="actualiser">
        <ion-refresher-content />
      </ion-refresher>

      <EmptyState v-if="chargement && images.length === 0" loading />
      <EmptyState v-else-if="images.length === 0" message="Aucune image" />
      <ImageGrid v-else :images="images" @select="ouvrirFiche" />

      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button @click="router.push({ name: 'Upload' })">
          <ion-icon :icon="add" />
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonFab, IonFabButton, IonIcon, IonPage, IonRefresher, IonRefresherContent } from '@ionic/vue';
import { add } from 'ionicons/icons';
import { useRouter } from 'vue-router';

import EmptyState from '@/components/EmptyState.vue';
import ImageGrid from '@/components/ImageGrid.vue';
import { useImages } from '@/composables/useImages';
import { getImages } from '@/services/api';

const router = useRouter();
const { images, chargement, actualiser } = useImages(getImages);

function ouvrirFiche(id: string) {
  router.push({ name: 'Detail', params: { id } });
}
</script>
