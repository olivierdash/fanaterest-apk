<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />

      <ion-tab-bar slot="bottom" expand="block">
        <ion-tab-button tab="home" href="/tabs/home">
          <ion-icon :icon="estActif('Home') ? home : homeOutline" />
          <ion-label>Accueil</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="search" href="/tabs/search">
          <ion-icon :icon="estActif('Search') ? search : searchOutline" />
          <ion-label>Recherche</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="profil" href="/tabs/profil">
          <ion-icon :icon="estActif('Profile') ? person : personOutline" />
          <ion-label>Profil</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { IonIcon, IonLabel, IonPage, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/vue';
import { home, homeOutline, person, personOutline, search, searchOutline } from 'ionicons/icons';
import { useRoute } from 'vue-router';
import { onMounted } from 'vue';

import { initialiserNotifications } from '@/services/push';

const route = useRoute();

onMounted(() => {
  initialiserNotifications().catch((erreur) => console.error('Notifications:', erreur));
});

function estActif(name: string): boolean {
  return route.name === name;
}
</script>

<style scoped>
ion-tab-bar {
  width: 100%;
  max-width: var(--app-max-width);
  margin: 0 auto;
}
</style>
