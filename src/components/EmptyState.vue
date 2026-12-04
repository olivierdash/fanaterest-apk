<template>
  <div class="empty-state">
    <ion-spinner v-if="loading" />
    <ion-icon v-else-if="icon" :icon="icon" />
    <p v-if="message">{{ message }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { IonIcon, IonSpinner } from '@ionic/vue';

withDefaults(
  defineProps<{
    icon?: string;
    message?: string;
    loading?: boolean;
  }>(),
  {
    icon: undefined,
    message: undefined,
    loading: false,
  },
);
</script>

<style scoped>
.empty-state {
  padding: 60px 24px;
  text-align: center;
  color: var(--ion-color-medium);
}

.empty-state ion-icon {
  font-size: 64px;
  margin-bottom: 12px;
  opacity: 0.5;
}

.empty-state p {
  margin: 4px 0;
  font-size: 15px;
}
</style>
