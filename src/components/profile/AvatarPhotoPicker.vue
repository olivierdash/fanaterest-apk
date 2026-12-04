<template>
  <div class="avatar-picker">
    <ion-avatar class="avatar-preview">
      <img v-if="photo.preview.value" :src="photo.preview.value" alt="Photo de profil" />
      <span v-else class="avatar-initials">{{ initials }}</span>
    </ion-avatar>

    <button type="button" class="avatar-change" :disabled="disabled" @click="photo.ouvrirChoixSource">
      <ion-icon :icon="cameraOutline" aria-hidden="true" />
      <span>{{ bouton }}</span>
    </button>

    <ImageCropModal
      :is-open="photo.cropOpen.value"
      :source="photo.cropSource.value"
      :frames="['square']"
      initial-frame="square"
      @cancel="photo.annulerRecadrage"
      @confirm="surSelection"
    />
  </div>
</template>

<script setup lang="ts">
import { IonAvatar, IonIcon } from '@ionic/vue';
import { cameraOutline } from 'ionicons/icons';
import { watch } from 'vue';

import ImageCropModal from '@/components/upload/ImageCropModal.vue';
import { useAvatarPhoto } from '@/composables/useAvatarPhoto';

const props = withDefaults(
  defineProps<{
    photoUrl?: string | null;
    initials?: string;
    bouton?: string;
    disabled?: boolean;
  }>(),
  {
    photoUrl: null,
    initials: '?',
    bouton: 'Changer la photo',
    disabled: false,
  },
);

const emit = defineEmits<{
  select: [file: File];
}>();

const photo = useAvatarPhoto();

watch(
  () => props.photoUrl,
  (url) => photo.setPhoto(url),
  { immediate: true },
);

function surSelection(payload: { file: File }) {
  photo.surRecadrage(payload);
  emit('select', payload.file);
}

function reset() {
  photo.setPhoto(props.photoUrl);
}

defineExpose({ reset });
</script>

<style scoped>
.avatar-picker {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.avatar-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 116px;
  height: 116px;
  border: 3px solid var(--app-primary-light);
  box-shadow: var(--app-shadow-card);
  background: var(--app-primary);
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-initials {
  color: #ffffff;
  font-size: 40px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.avatar-change {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 42px;
  padding: 0 18px;
  border: 1.5px solid var(--app-primary);
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  color: var(--app-primary);
  font-family: var(--ion-font-family);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.18s ease,
    opacity 0.18s ease;
}

.avatar-change:hover:not(:disabled),
.avatar-change:focus-visible:not(:disabled) {
  background: rgba(91, 76, 219, 0.08);
}

.avatar-change:disabled {
  cursor: default;
  opacity: 0.5;
}

.avatar-change ion-icon {
  font-size: 18px;
}

@media (prefers-color-scheme: dark) {
  .avatar-change:hover:not(:disabled),
  .avatar-change:focus-visible:not(:disabled) {
    background: rgba(139, 124, 255, 0.18);
  }
}
</style>
