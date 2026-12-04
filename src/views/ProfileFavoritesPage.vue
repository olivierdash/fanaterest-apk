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

    <ion-content class="profile-content">
      <ion-refresher slot="fixed" @ionRefresh="actualiser">
        <ion-refresher-content />
      </ion-refresher>

      <div class="panel-container">
        <ProfileFavoritesPanel
          :images="images"
          :favorite-ids="favoriteIds"
          :loading="chargement"
          @select="ouvrirFiche"
          @toggle-favorite="basculerFavori"
        />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import { useRouter } from 'vue-router';

import ProfileFavoritesPanel from '@/components/profile/ProfileFavoritesPanel.vue';
import { useFavorites } from '@/composables/useFavorites';
import { useImages } from '@/composables/useImages';
import { useRefresher } from '@/composables/useRefresher';
import { getCurrentUser, getFavoriteImages } from '@/services/api';

const router = useRouter();

const { images, chargement, charger } = useImages(async () => {
  const user = getCurrentUser();
  return user ? getFavoriteImages(user.uid) : [];
});
const { favoriteIds, charger: chargerFavoris, basculer } = useFavorites();

const actualiser = useRefresher(async () => {
  await Promise.all([charger(), chargerFavoris()]);
});

async function basculerFavori(id: string) {
  const estFavori = await basculer(id);
  if (estFavori === null) return;

  if (!estFavori) {
    images.value = images.value.filter((image) => image.id !== id);
  }
}

function ouvrirFiche(id: string) {
  router.push({ name: 'Detail', params: { id } });
}
</script>

<style scoped>
.profile-content {
  --background: var(--app-bg);
}

.panel-container {
  width: 100%;
  max-width: var(--app-max-width);
  margin: 0 auto;
  padding: 4px 16px 24px;
  box-sizing: border-box;
}
</style>
