<template>
  <div class="profile-panel">
    <EmptyState v-if="loading && images.length === 0" loading />
    <EmptyState v-else-if="images.length === 0" :icon="imagesOutline" message="Aucune entrée créée">
      <ion-button fill="clear" router-link="/tabs/upload">Créer ma première entrée</ion-button>
    </EmptyState>
    <ImageGrid
      v-else
      :images="images"
      :favorite-ids="favoriteIds"
      meta="date"
      @select="emit('select', $event)"
      @toggle-favorite="emit('toggle-favorite', $event)"
    />
  </div>
</template>

<script setup lang="ts">
import { IonButton } from '@ionic/vue';
import { imagesOutline } from 'ionicons/icons';

import EmptyState from '@/components/EmptyState.vue';
import ImageGrid from '@/components/ImageGrid.vue';
import type { Image } from '@/types/images';

withDefaults(
  defineProps<{
    images: Image[];
    favoriteIds?: string[];
    loading?: boolean;
  }>(),
  {
    favoriteIds: () => [],
    loading: false,
  },
);

const emit = defineEmits<{
  select: [id: string];
  'toggle-favorite': [id: string];
}>();
</script>

<style scoped>
.profile-panel {
  width: 100%;
}

.profile-panel :deep(.images-grid) {
  max-width: none;
  padding: 8px 0 24px;
}
</style>
