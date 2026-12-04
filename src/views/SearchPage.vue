<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-searchbar
          v-model="terme"
          placeholder="Rechercher un titre, une description..."
          :debounce="300"
          @ionInput="filtrer"
          @ionClear="reinitialiser"
        />
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="actualiser">
        <ion-refresher-content />
      </ion-refresher>

      <EmptyState v-if="!terme.trim()" :icon="searchOutline" message="Recherchez parmi toutes les images">
        <p class="hint">Tapez un mot-clé pour commencer</p>
      </EmptyState>
      <EmptyState v-else-if="chargement" loading />
      <EmptyState v-else-if="resultats.length === 0" :icon="sadOutline" :message="`Aucun résultat pour « ${terme} »`" />
      <ImageGrid v-else :images="resultats" @select="ouvrirFiche" />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonContent,
  IonHeader,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonToolbar,
  onIonViewWillEnter,
} from '@ionic/vue';
import { sadOutline, searchOutline } from 'ionicons/icons';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import EmptyState from '@/components/EmptyState.vue';
import ImageGrid from '@/components/ImageGrid.vue';
import { useImages } from '@/composables/useImages';
import { useRefresher } from '@/composables/useRefresher';
import { getImages } from '@/services/api';
import type { Image } from '@/types/images';

const router = useRouter();

const terme = ref('');
const resultats = ref<Image[]>([]);
const {
  images: toutesImages,
  chargement,
  charger,
} = useImages(getImages, {
  auto: false,
  initialLoading: false,
});

// Filtrage côté client : titre + description + auteur
function filtrer() {
  const q = terme.value.trim().toLowerCase();

  if (!q) {
    resultats.value = [];
    return;
  }

  resultats.value = toutesImages.value.filter((img) => {
    const titre = (img.titre ?? '').toLowerCase();
    const description = (img.description ?? '').toLowerCase();
    const auteur = (img.auteur ?? '').toLowerCase();
    return titre.includes(q) || description.includes(q) || auteur.includes(q);
  });
}

// Recharge les images puis conserve le filtre courant.
async function actualiserResultats() {
  await charger();
  if (terme.value.trim()) filtrer();
}

const actualiser = useRefresher(actualiserResultats);

function reinitialiser() {
  terme.value = '';
  resultats.value = [];
}

function ouvrirFiche(id: string) {
  router.push({ name: 'Detail', params: { id } });
}

onIonViewWillEnter(actualiserResultats);
</script>

<style scoped>
.hint {
  font-size: 13px;
  opacity: 0.7;
}
</style>
