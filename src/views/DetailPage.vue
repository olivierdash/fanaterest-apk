<template>
  <ion-page class="detail-page">
    <ion-content ref="contenu" class="detail-content">
      <ion-refresher slot="fixed" @ionRefresh="actualiser">
        <ion-refresher-content />
      </ion-refresher>

      <EmptyState v-if="chargement" loading />
      <EmptyState v-else-if="!image" :icon="imageOutline" message="Image introuvable" />

      <div v-else class="detail-screen">
        <article class="detail-card">
          <div class="detail-media">
            <img
              class="detail-image"
              :src="image.imageUrl"
              :alt="image.titre"
              :style="image.frame ? { aspectRatio: getFrameCss(image.frame) } : undefined"
            />

            <button type="button" class="detail-back" aria-label="Retour" @click="retour">
              <ion-icon :icon="arrowBack" />
            </button>
          </div>

          <div class="detail-body">
            <header class="detail-heading">
              <h1 class="detail-title">{{ image.titre }}</h1>
              <p class="detail-meta">{{ image.auteur || 'Anonyme' }} · {{ dateAffichee }}</p>
            </header>

            <p v-if="image.description" class="detail-description">
              {{ image.description }}
            </p>

            <div class="detail-actions">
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
            </div>
          </div>
        </article>

        <section v-if="autresImages.length" class="detail-more">
          <ImageGrid
            :images="autresImages"
            :favorite-ids="favoriteIds"
            meta="author"
            @select="ouvrirFiche"
            @toggle-favorite="basculer"
          />
        </section>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonIcon, IonPage, IonRefresher, IonRefresherContent, onIonViewWillEnter } from '@ionic/vue';
import { arrowBack, heart, heartOutline, imageOutline } from 'ionicons/icons';
import { computed, nextTick, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import EmptyState from '@/components/EmptyState.vue';
import ImageGrid from '@/components/ImageGrid.vue';
import { useFavorites } from '@/composables/useFavorites';
import { useRefresher } from '@/composables/useRefresher';
import { getFrameCss } from '@/constants/imageFrames';
import { getImage, getImages } from '@/services/api';
import type { Image } from '@/types/images';
import { formatDate } from '@/utils/date';
import { notify } from '@/utils/notify';

const route = useRoute();
const router = useRouter();
const contenu = ref<InstanceType<typeof IonContent> | null>(null);
const image = ref<Image | null>(null);
const galerie = ref<Image[]>([]);
const chargement = ref(true);

const { favoriteIds, charger: chargerFavoris, basculer } = useFavorites();

const estFavorite = computed(() => !!image.value && favoriteIds.value.includes(image.value.id));
const dateAffichee = computed(() => (image.value ? formatDate(image.value.date) : ''));
const autresImages = computed(() => galerie.value.filter((item) => item.id !== image.value?.id));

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

async function chargerGalerie() {
  galerie.value = await getImages();
}

const actualiser = useRefresher(async () => {
  await Promise.all([chargerImage(), chargerGalerie(), chargerFavoris()]);
});

async function toggleFavorite() {
  if (!image.value?.id) return;

  const isFavorite = await basculer(image.value.id);
  if (isFavorite === null) return;

  await notify(isFavorite ? 'Ajouté aux favoris' : 'Retiré des favoris', {
    color: isFavorite ? 'success' : 'medium',
  });
}

function ouvrirFiche(id: string) {
  router.push({ name: 'Detail', params: { id } });
}

function retour() {
  if (window.history.state?.back) {
    router.back();
  } else {
    router.replace({ name: 'Home' });
  }
}

onIonViewWillEnter(async () => {
  await Promise.all([chargerImage(), chargerGalerie()]);
});

watch(
  () => route.params.id,
  async (id) => {
    if (typeof id === 'string' && route.name === 'Detail') {
      await chargerImage();

      nextTick(() => {
        (contenu.value?.$el as HTMLIonContentElement | undefined)?.scrollToTop(0);
      });
    }
  },
);
</script>

<style scoped>
.detail-page {
  font-family: 'Inter', sans-serif;
}

.detail-content {
  --background: var(--app-bg);
  --padding-top: calc(12px + env(safe-area-inset-top));
}

.detail-screen {
  width: 100%;
  max-width: var(--app-max-width);
  margin: 0 auto;
  padding: 0 0 calc(32px + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.detail-card {
  overflow: hidden;
  background: var(--app-surface);
}

.detail-media {
  position: relative;
  background: var(--app-field);
}

.detail-image {
  display: block;
  width: 100%;
  height: auto;
  object-fit: cover;
}

.detail-back {
  position: absolute;
  top: 12px;
  left: 12px;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #ffffff;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    transform 0.15s ease;
}

.detail-back:hover {
  background: rgba(0, 0, 0, 0.5);
}

.detail-back:active {
  transform: scale(0.94);
}

.detail-back:focus-visible {
  outline: 2px solid #ffffff;
  outline-offset: 2px;
}

.detail-back ion-icon {
  font-size: 24px;
}

.detail-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
}

.detail-heading {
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
  color: var(--app-text-primary);
  overflow-wrap: anywhere;
}

.detail-meta {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 18px;
  letter-spacing: 0.1px;
  color: var(--app-text-muted);
}

.detail-description {
  margin: 0;
  font-size: 15px;
  font-weight: 400;
  line-height: 22px;
  color: var(--app-text-body);
  white-space: pre-line;
  text-wrap: pretty;
}

.detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 4px;
}

.detail-favorite {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: var(--app-field);
  color: var(--app-text-body);
  cursor: pointer;
  transition:
    background-color 120ms ease-out,
    color 120ms ease-out,
    transform 120ms ease-out;
}

.detail-favorite:active {
  transform: scale(0.96);
}

.detail-favorite:focus-visible {
  outline: 2px solid var(--app-primary);
  outline-offset: 2px;
}

.detail-favorite ion-icon {
  font-size: 22px;
}

.detail-favorite.is-favorite {
  background: rgba(229, 72, 77, 0.12);
  color: var(--app-favorite);
}

.detail-more {
  margin-top: 20px;
}

.detail-screen .detail-more :deep(.images-grid) {
  padding: 8px 16px 0;
}
</style>
