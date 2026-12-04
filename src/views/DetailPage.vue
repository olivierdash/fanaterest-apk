<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/home" />
        </ion-buttons>
        <ion-title>Détail</ion-title>

        <!-- Bouton favori : visible uniquement si l'image appartient à l'utilisateur -->
        <ion-buttons slot="end" v-if="estProprietaire">
          <ion-button @click="toggleFavorite">
            <ion-icon
              :icon="image?.isFavorite ? heart : heartOutline"
              :color="image?.isFavorite ? 'danger' : 'medium'"
              slot="icon-only"
            />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="actualiser">
        <ion-refresher-content />
      </ion-refresher>

      <p v-if="chargement" class="ion-padding">Chargement...</p>
      <p v-else-if="!image" class="ion-padding">Image introuvable</p>

      <ion-card v-else>
        <img :src="image.imageUrl" :alt="image.titre" />
        <ion-card-header>
          <ion-card-title>{{ image.titre }}</ion-card-title>
          <ion-card-subtitle> {{ image.auteur || 'Anonyme' }} · {{ dateAffichee }} </ion-card-subtitle>
        </ion-card-header>
        <ion-card-content>{{ image.description }}</ion-card-content>
      </ion-card>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter,
} from '@ionic/vue';
import { heart, heartOutline } from 'ionicons/icons';
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import { useRefresher } from '@/composables/useRefresher';
import { getCurrentUser, getImage, setFavorite } from '@/services/api';
import type { Image } from '@/types/images';
import { formatDate } from '@/utils/date';
import { notify } from '@/utils/notify';

const route = useRoute();
const image = ref<Image | null>(null);
const chargement = ref(true);

const estProprietaire = computed(() => !!image.value && getCurrentUser()?.uid === image.value.userId);

const dateAffichee = computed(() => (image.value ? formatDate(image.value.date) : ''));

async function chargerImage() {
  const id = route.params.id as string;

  if (image.value?.id !== id) {
    chargement.value = true;
  }

  try {
    image.value = await getImage(id);
  } finally {
    chargement.value = false;
  }
}

const actualiser = useRefresher(chargerImage);

async function toggleFavorite() {
  if (!image.value?.id) return;

  const nouvelleValeur = !image.value.isFavorite;
  await setFavorite(image.value.id, nouvelleValeur);
  image.value.isFavorite = nouvelleValeur;

  await notify(nouvelleValeur ? 'Ajouté aux favoris' : 'Retiré des favoris', {
    color: nouvelleValeur ? 'success' : 'medium',
  });
}

onIonViewWillEnter(chargerImage);

// La page peut être réutilisée par le router si seul l'id change.
watch(
  () => route.params.id,
  (id) => {
    if (typeof id === 'string' && route.name === 'Detail') {
      chargerImage();
    }
  },
);
</script>

<style scoped>
ion-card img {
  width: 100%;
  max-height: 400px;
  object-fit: cover;
}
</style>
