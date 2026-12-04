<template>
  <div class="images-grid" :class="`images-grid--${variant}`" :style="{ '--columns': columns }">
    <article v-for="image in images" :key="image.id" class="image-card" @click="emit('select', image.id)">
      <img :src="image.imageUrl" :alt="image.titre" loading="lazy" />

      <div v-if="variant === 'card'" class="image-overlay">
        <div class="image-meta">
          <h2>{{ image.titre }}</h2>
          <p>{{ meta === 'date' ? formatDate(image.date) : image.auteur || 'Anonyme' }}</p>
        </div>

        <button
          type="button"
          class="favorite-btn"
          :class="{ 'is-favorite': estFavorite(image.id) }"
          :aria-label="estFavorite(image.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'"
          :aria-pressed="estFavorite(image.id)"
          @click.stop="emit('toggle-favorite', image.id)"
        >
          <ion-icon :icon="estFavorite(image.id) ? heart : heartOutline" />
        </button>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { heart, heartOutline } from 'ionicons/icons';

import type { Image } from '@/types/images';
import { formatDate } from '@/utils/date';

const props = withDefaults(
  defineProps<{
    images: Image[];
    columns?: string;
    variant?: 'card' | 'thumb';
    favoriteIds?: string[];
    meta?: 'author' | 'date';
  }>(),
  {
    columns: '2',
    variant: 'card',
    favoriteIds: () => [],
    meta: 'author',
  },
);

const emit = defineEmits<{
  select: [id: string];
  'toggle-favorite': [id: string];
}>();

function estFavorite(imageId: string): boolean {
  return props.favoriteIds.includes(imageId);
}
</script>

<style scoped>
.images-grid {
  display: grid;
  grid-template-columns: repeat(var(--columns, 2), minmax(0, 1fr));
  gap: 12px;
  width: 100%;
  max-width: var(--app-max-width);
  margin: 0 auto;
  padding: 8px 16px 104px;
}

.images-grid--thumb {
  gap: 8px;
  padding: 8px 16px 24px;
}

.image-card {
  position: relative;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  border-radius: var(--app-radius-lg);
  background: var(--app-field);
  box-shadow: var(--app-shadow-card);
  cursor: pointer;
  isolation: isolate;
  -webkit-tap-highlight-color: transparent;
}

.image-card img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s ease;
}

.image-card:hover img {
  transform: scale(1.05);
}

.image-card:active {
  transform: scale(0.985);
}

.image-overlay {
  position: absolute;
  inset: auto 0 0 0;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
  padding: 36px 10px 10px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0) 100%);
  color: #ffffff;
}

.image-meta {
  min-width: 0;
}

.image-meta h2 {
  margin: 0;
  overflow: hidden;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.25;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.image-meta p {
  margin: 2px 0 0;
  overflow: hidden;
  color: rgba(255, 255, 255, 0.72);
  font-size: 12px;
  font-weight: 400;
  line-height: 1.25;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.favorite-btn {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 28px;
  height: 28px;
  margin: -4px -4px -4px 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: #ffffff;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.favorite-btn ion-icon {
  font-size: 18px;
}

.favorite-btn.is-favorite {
  color: var(--app-favorite);
}

.images-grid--thumb .image-card {
  border-radius: var(--app-radius-md);
  box-shadow: none;
}

.images-grid--thumb .image-card img,
.images-grid--thumb .image-card:hover img {
  transform: none;
}
</style>
