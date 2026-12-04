<template>
  <ion-page class="detail-page">
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/home" text="" />
        </ion-buttons>
        <ion-buttons slot="end">
          <span class="toolbar-spacer" aria-hidden="true"></span>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="actualiser">
        <ion-refresher-content />
      </ion-refresher>

      <EmptyState v-if="chargement" loading />
      <EmptyState v-else-if="!image" :icon="imageOutline" message="Image introuvable" />

      <div v-else class="detail-screen">
        <article class="detail-card">
          <img class="detail-image" :src="image.imageUrl" :alt="image.titre" />

          <header class="detail-heading">
            <div class="detail-heading-text">
              <h1 class="detail-title">{{ image.titre }}</h1>
              <p class="detail-meta">{{ image.auteur || 'Anonyme' }} · {{ dateAffichee }}</p>
            </div>

            <button
              type="button"
              class="detail-favorite"
              :class="{ 'is-favorite': estFavorite }"
              :aria-label="estFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'"
              :aria-pressed="estFavorite"
              @click="toggleFavorite"
            >
              <ion-icon :icon="estFavorite ? heart : heartOutline" />
            </button>
          </header>

          <p v-if="image.description" class="detail-description">
            {{ image.description }}
          </p>
        </article>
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
  IonIcon,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonToolbar,
  onIonViewWillEnter,
} from '@ionic/vue';
import { heart, heartOutline, imageOutline } from 'ionicons/icons';
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import EmptyState from '@/components/EmptyState.vue';
import { useFavorites } from '@/composables/useFavorites';
import { useRefresher } from '@/composables/useRefresher';
import { getImage } from '@/services/api';
import type { Image } from '@/types/images';
import { formatDate } from '@/utils/date';
import { notify } from '@/utils/notify';

const route = useRoute();
const image = ref<Image | null>(null);
const chargement = ref(true);

const { favoriteIds, charger: chargerFavoris, basculer } = useFavorites();

const estFavorite = computed(() => !!image.value && favoriteIds.value.includes(image.value.id));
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

const actualiser = useRefresher(async () => {
  await Promise.all([chargerImage(), chargerFavoris()]);
});

async function toggleFavorite() {
  if (!image.value?.id) return;

  const isFavorite = await basculer(image.value.id);
  if (isFavorite === null) return;

  await notify(isFavorite ? 'Ajouté aux favoris' : 'Retiré des favoris', {
    color: isFavorite ? 'success' : 'medium',
  });
}

onIonViewWillEnter(chargerImage);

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
.detail-page {
  --d-bg: #fafafa;
  --d-surface: #ffffff;
  --d-container: #f2f2f7;
  --d-container-high: #e5e5ea;
  --d-title: #1a1a1a;
  --d-body: #4a4a4a;
  --d-primary: #5b4cdb;
  --d-favorite: #e5484d;
  --d-favorite-soft: #ffedeb;
  --d-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  font-family: 'Inter', sans-serif;
}

ion-header {
  box-shadow: none;
}

ion-header::after {
  display: none;
}

ion-toolbar {
  --background: var(--d-bg);
  --border-width: 0;
  --min-height: 64px;
  --padding-start: 20px;
  --padding-end: 20px;
  --padding-top: 24px;
  --padding-bottom: 16px;
}

ion-title {
  padding-inline: 0;
  font-family: 'Inter', sans-serif;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.1px;
  text-align: center;
  color: var(--d-title);
}

ion-back-button {
  --color: var(--d-body);
  --icon-margin-end: 0;
  --icon-margin-start: 0;
  --icon-padding-end: 0;
  --icon-padding-start: 0;
  --padding-end: 0;
  --padding-start: 0;
}

ion-back-button::part(native) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  min-height: 40px;
  padding: 0;
  border-radius: 9999px;
  background: var(--d-container);
  transition: background-color 120ms ease-out;
}

ion-back-button::part(native):hover {
  background: var(--d-container-high);
}

ion-back-button::part(icon) {
  margin: 0;
  padding: 0;
  font-size: 24px;
}

.toolbar-spacer {
  display: block;
  width: 40px;
  height: 40px;
}

ion-content {
  --background: var(--d-bg);
}

.detail-screen {
  width: 100%;
  max-width: 390px;
  margin: 0 auto;
  padding: 0 16px 32px;
}

.detail-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  overflow: hidden;
  border-radius: 16px;
  background: var(--d-surface);
  box-shadow: var(--d-shadow);
}

.detail-image {
  display: block;
  width: 100%;
  max-height: 460px;
  border-radius: 12px;
  background: var(--d-container);
  object-fit: cover;
}

.detail-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.detail-heading-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.detail-title {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  line-height: 28px;
  letter-spacing: -0.2px;
  color: var(--d-title);
  overflow-wrap: anywhere;
}

.detail-meta {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 18px;
  letter-spacing: 0.1px;
  color: var(--d-body);
}

.detail-favorite {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 9999px;
  background: var(--d-container);
  color: var(--d-body);
  cursor: pointer;
  transition:
    background-color 120ms ease-out,
    color 120ms ease-out,
    transform 120ms ease-out;
}

.detail-favorite:active {
  transform: scale(0.95);
}

.detail-favorite:focus-visible {
  outline: 2px solid var(--d-primary);
  outline-offset: 2px;
}

.detail-favorite ion-icon {
  font-size: 22px;
}

.detail-favorite.is-favorite {
  background: var(--d-favorite-soft);
  color: var(--d-favorite);
}

.detail-description {
  margin: 0;
  font-size: 15px;
  font-weight: 400;
  line-height: 22px;
  color: var(--d-body);
  white-space: pre-line;
  text-wrap: pretty;
}
</style>
