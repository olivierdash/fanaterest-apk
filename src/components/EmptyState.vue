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
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 220px;
  padding: 48px 24px;
  text-align: center;
  color: var(--app-text-muted);
}

.empty-state ion-icon {
  margin-bottom: 12px;
  color: var(--app-text-muted);
  font-size: 56px;
  opacity: 0.55;
}

.empty-state p {
  margin: 4px 0;
  color: var(--app-text-body);
  font-size: 15px;
  line-height: 1.5;
}
</style>
