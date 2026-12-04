<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/profil" text="Profil" />
        </ion-buttons>
        <ion-title>Mes favoris</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="actualiser">
        <ion-refresher-content />
      </ion-refresher>

      <ImageGrid v-if="images.length > 0" :images="images" columns="4" variant="thumb" @select="ouvrirFiche" />
      <EmptyState v-else-if="!chargement" :icon="heartOutline" message="Aucun favori">
        <ion-button fill="clear" router-link="/tabs/search"> Explorer les images </ion-button>
      </EmptyState>
      <EmptyState v-else loading />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import { heartOutline } from 'ionicons/icons';
import { useRouter } from 'vue-router';

import EmptyState from '@/components/EmptyState.vue';
import ImageGrid from '@/components/ImageGrid.vue';
import { useImages } from '@/composables/useImages';
import { getCurrentUser, getImagesByUser } from '@/services/api';

const router = useRouter();

const { images, chargement, actualiser } = useImages(async () => {
  const user = getCurrentUser();
  return user ? getImagesByUser(user.uid, true) : [];
});

function ouvrirFiche(id: string) {
  router.push({ name: 'Detail', params: { id } });
}
</script>
