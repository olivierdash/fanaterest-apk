<template>
  <ion-grid class="images-grid" :class="`images-grid--${variant}`">
    <ion-row>
      <ion-col :size="columns" v-for="image in images" :key="image.id">
        <div class="image-card" @click="emit('select', image.id)">
          <div class="image-wrapper">
            <img :src="image.imageUrl" :alt="image.titre" loading="lazy" />
          </div>
          <div v-if="variant === 'card'" class="image-info">
            <h2>{{ image.titre }}</h2>
          </div>
        </div>
      </ion-col>
    </ion-row>
  </ion-grid>
</template>

<script setup lang="ts">
import { IonCol, IonGrid, IonRow } from '@ionic/vue';

import type { Image } from '@/types/images';

withDefaults(
  defineProps<{
    images: Image[];
    columns?: string;
    variant?: 'card' | 'thumb';
  }>(),
  {
    columns: '6',
    variant: 'card',
  },
);

const emit = defineEmits<{
  select: [id: string];
}>();
</script>

<style scoped>
.images-grid {
  padding: 8px;
}

.images-grid--thumb {
  padding: 2px;
}

.image-card {
  background: var(--ion-card-background, var(--ion-background-color));
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  transition: transform 0.15s ease;
  cursor: pointer;
}

.image-card:active {
  transform: scale(0.97);
}

.image-wrapper {
  width: 100%;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background: var(--ion-color-light);
}

.image-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.image-info {
  padding: 8px 10px 10px;
}

.image-info h2 {
  font-size: 14px;
  font-weight: 600;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.images-grid--thumb .image-card {
  border-radius: 2px;
  box-shadow: none;
}

.images-grid--thumb .image-wrapper {
  border-radius: 2px;
}
</style>
