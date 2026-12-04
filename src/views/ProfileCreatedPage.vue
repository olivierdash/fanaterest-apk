<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/profil" text="Profil" />
        </ion-buttons>
        <ion-title>Mes créations</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="actualiser">
        <ion-refresher-content />
      </ion-refresher>

      <ImageGrid v-if="images.length > 0" :images="images" columns="4" variant="thumb" @select="ouvrirFiche" />
      <EmptyState v-else-if="!chargement" :icon="imagesOutline" message="Aucune entrée créée">
        <ion-button fill="clear" router-link="/tabs/upload"> Créer ma première entrée </ion-button>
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
import { imagesOutline } from 'ionicons/icons';
import { useRouter } from 'vue-router';

import EmptyState from '@/components/EmptyState.vue';
import ImageGrid from '@/components/ImageGrid.vue';
import { useImages } from '@/composables/useImages';
import { getCurrentUser, getImagesByUser } from '@/services/api';

const router = useRouter();

const { images, chargement, actualiser } = useImages(async () => {
  const user = getCurrentUser();
  return user ? getImagesByUser(user.uid) : [];
});

function ouvrirFiche(id: string) {
  router.push({ name: 'Detail', params: { id } });
}
</script>
