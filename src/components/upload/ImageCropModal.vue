<template>
  <ion-modal
    :is-open="isOpen"
    class="crop-modal"
    :backdrop-dismiss="false"
    @did-present="mesurerCadre"
    @did-dismiss="emit('cancel')"
  >
    <ion-header class="crop-header">
      <ion-toolbar>
        <div class="crop-header-inner">
          <button type="button" class="header-action" @click="emit('cancel')">Annuler</button>

          <h1 class="crop-title">Recadrer</h1>

          <button
            type="button"
            class="header-action header-action--primary"
            :disabled="!pret || traitement"
            @click="valider"
          >
            <ion-spinner v-if="traitement" name="crescent" />
            <span v-else>Utiliser</span>
          </button>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="crop-content">
      <div class="crop-body">
        <div class="crop-stage">
          <div
            ref="viewportRef"
            class="crop-viewport"
            :style="{ aspectRatio: frameCss }"
            role="group"
            aria-label="Zone de recadrage"
            @pointerdown="demarrerDeplacement"
            @pointermove="deplacer"
            @pointerup="terminerDeplacement"
            @pointercancel="terminerDeplacement"
          >
            <img
              v-if="source"
              ref="imageRef"
              :src="source"
              class="crop-image"
              :style="imageStyle"
              alt="Photo à recadrer"
              draggable="false"
              @load="imageChargee"
            />
          </div>
        </div>

        <div v-if="formatsDisponibles.length > 1" class="crop-formats" role="group" aria-label="Format du cadre">
          <button
            v-for="option in formatsDisponibles"
            :key="option.id"
            type="button"
            class="crop-format"
            :class="{ 'is-active': frame === option.id }"
            :aria-pressed="frame === option.id"
            @click="choisirFormat(option.id)"
          >
            <span>{{ option.label }}</span>
            <small>{{ option.shortLabel }}</small>
          </button>
        </div>

        <label class="crop-zoom">
          <span class="crop-zoom-label">Zoom</span>
          <input
            v-model.number="zoom"
            type="range"
            min="1"
            max="3"
            step="0.01"
            aria-label="Zoom de la photo"
            @input="ajusterLimites"
          />
        </label>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { IonContent, IonHeader, IonModal, IonSpinner, IonToolbar } from '@ionic/vue';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { DEFAULT_IMAGE_FRAME, IMAGE_FRAMES, getFrameCss, type ImageFrame } from '@/constants/imageFrames';
import { clampOffset, cropImageToFile, getCoverLayout } from '@/utils/cropImage';
import { notify } from '@/utils/notify';

const props = withDefaults(
  defineProps<{
    isOpen: boolean;
    source: string | null;
    initialFrame?: ImageFrame;
    frames?: ImageFrame[];
  }>(),
  {
    initialFrame: DEFAULT_IMAGE_FRAME,
    frames: () => IMAGE_FRAMES.map((option) => option.id),
  },
);

const emit = defineEmits<{
  cancel: [];
  confirm: [{ file: File; frame: ImageFrame }];
}>();

const frame = ref<ImageFrame>(DEFAULT_IMAGE_FRAME);
const zoom = ref(1);
const offsetX = ref(0);
const offsetY = ref(0);
const dragging = ref(false);
const traitement = ref(false);
const pret = ref(false);

const viewportRef = ref<HTMLElement | null>(null);
const imageRef = ref<HTMLImageElement | null>(null);
const cadre = ref({ width: 0, height: 0 });
const sourceSize = ref({ width: 0, height: 0 });
const dernierPoint = ref({ x: 0, y: 0 });

const frameCss = computed(() => getFrameCss(frame.value));

const formatsDisponibles = computed(() => {
  const demandes = props.frames
    .map((id) => IMAGE_FRAMES.find((option) => option.id === id))
    .filter((option): option is (typeof IMAGE_FRAMES)[number] => Boolean(option));

  return demandes.length > 0 ? demandes : IMAGE_FRAMES;
});

const miseEnPage = computed(() =>
  getCoverLayout(sourceSize.value.width, sourceSize.value.height, cadre.value, zoom.value),
);

const imageStyle = computed(() => {
  const layout = miseEnPage.value;

  if (!cadre.value.width || !sourceSize.value.width) {
    return {};
  }

  return {
    width: `${layout.width}px`,
    height: `${layout.height}px`,
    left: `${(cadre.value.width - layout.width) / 2 + offsetX.value}px`,
    top: `${(cadre.value.height - layout.height) / 2 + offsetY.value}px`,
  };
});

function ajusterLimites() {
  const layout = miseEnPage.value;
  offsetX.value = clampOffset(offsetX.value, layout.maxOffsetX);
  offsetY.value = clampOffset(offsetY.value, layout.maxOffsetY);
}

function mesurerCadre() {
  const viewport = viewportRef.value;
  if (!viewport) return;

  const rect = viewport.getBoundingClientRect();
  cadre.value = { width: rect.width, height: rect.height };
  ajusterLimites();
  pret.value = sourceSize.value.width > 0 && rect.width > 0 && rect.height > 0;
}

function imageChargee() {
  const image = imageRef.value;
  if (!image) return;

  sourceSize.value = { width: image.naturalWidth, height: image.naturalHeight };
  nextTick(() => mesurerCadre());
}

async function choisirFormat(id: ImageFrame) {
  if (frame.value === id) return;
  if (!formatsDisponibles.value.some((option) => option.id === id)) return;

  frame.value = id;
  zoom.value = 1;
  offsetX.value = 0;
  offsetY.value = 0;

  await nextTick();
  mesurerCadre();
}

function demarrerDeplacement(event: PointerEvent) {
  if (!pret.value) return;

  dragging.value = true;
  dernierPoint.value = { x: event.clientX, y: event.clientY };
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  event.preventDefault();
}

function deplacer(event: PointerEvent) {
  if (!dragging.value) return;

  const dx = event.clientX - dernierPoint.value.x;
  const dy = event.clientY - dernierPoint.value.y;
  dernierPoint.value = { x: event.clientX, y: event.clientY };

  const layout = miseEnPage.value;
  offsetX.value = clampOffset(offsetX.value + dx, layout.maxOffsetX);
  offsetY.value = clampOffset(offsetY.value + dy, layout.maxOffsetY);
  event.preventDefault();
}

function terminerDeplacement(event: PointerEvent) {
  if (!dragging.value) return;

  dragging.value = false;
  const viewport = event.currentTarget as HTMLElement;
  if (viewport.hasPointerCapture(event.pointerId)) {
    viewport.releasePointerCapture(event.pointerId);
  }
}

async function valider() {
  const image = imageRef.value;
  if (!image || !pret.value || traitement.value) return;

  traitement.value = true;
  try {
    const file = await cropImageToFile(image, sourceSize.value.width, sourceSize.value.height, cadre.value, {
      offsetX: offsetX.value,
      offsetY: offsetY.value,
      zoom: zoom.value,
    });

    emit('confirm', { file, frame: frame.value });
  } catch (error) {
    console.error('Error cropping image:', error);
    await notify('Impossible de recadrer la photo', { color: 'danger' });
  } finally {
    traitement.value = false;
  }
}

watch(
  () => [props.isOpen, props.source, props.initialFrame] as const,
  async ([ouvert, source, initialFrame]) => {
    if (!ouvert || !source) return;

    frame.value = formatsDisponibles.value.some((option) => option.id === initialFrame)
      ? initialFrame
      : formatsDisponibles.value[0].id;
    zoom.value = 1;
    offsetX.value = 0;
    offsetY.value = 0;
    sourceSize.value = { width: 0, height: 0 };
    pret.value = false;

    await nextTick();

    // Si la même source est réutilisée pour un nouveau recadrage, le navigateur
    // ne redéclenche pas « load » : on récupère directement les dimensions.
    const image = imageRef.value;
    if (image?.complete && image.naturalWidth > 0) {
      sourceSize.value = { width: image.naturalWidth, height: image.naturalHeight };
    }

    mesurerCadre();
  },
  { immediate: true },
);

watch(zoom, ajusterLimites);

onMounted(() => window.addEventListener('resize', mesurerCadre));
onBeforeUnmount(() => window.removeEventListener('resize', mesurerCadre));
</script>

<style scoped>
.crop-modal {
  --width: min(100%, var(--app-max-width));
  --height: 100%;
  --border-radius: 0;
  --backdrop-opacity: 0.4;
}

.crop-header {
  box-shadow: none;
}

.crop-header ion-toolbar {
  --background: var(--app-bg);
  --border-width: 0;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 8px;
  --padding-bottom: 8px;
  --min-height: 0;
}

.crop-header-inner {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr) 76px;
  align-items: center;
  width: 100%;
  padding: 0 12px;
  box-sizing: border-box;
}

.crop-title {
  margin: 0;
  overflow: hidden;
  color: var(--app-text-primary);
  font-size: 17px;
  font-weight: 700;
  line-height: 1.3;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-action {
  display: inline-flex;
  align-items: center;
  height: 40px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--app-text-body);
  font-family: var(--ion-font-family);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.header-action--primary {
  justify-content: flex-end;
  color: var(--app-primary);
}

.header-action:disabled {
  color: var(--app-text-muted);
  cursor: not-allowed;
}

.header-action:focus-visible {
  outline: 2px solid var(--app-primary);
  outline-offset: 2px;
}

.header-action ion-spinner {
  width: 18px;
  height: 18px;
}

.crop-content {
  --background: var(--app-bg);
}

.crop-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: var(--app-max-width);
  margin: 0 auto;
  padding: 20px 16px calc(24px + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.crop-stage {
  display: flex;
  justify-content: center;
}

.crop-viewport {
  position: relative;
  width: min(100%, 340px);
  overflow: hidden;
  border-radius: var(--app-radius-lg);
  background: #000000;
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.crop-viewport:active {
  cursor: grabbing;
}

.crop-image {
  position: absolute;
  max-width: none;
  pointer-events: none;
  user-select: none;
}

.crop-formats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.crop-format {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 10px 6px;
  border: 1.5px solid var(--app-border);
  border-radius: var(--app-radius-md);
  background: var(--app-field);
  color: var(--app-text-body);
  font-family: var(--ion-font-family);
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    color 0.18s ease,
    background 0.18s ease;
}

.crop-format span {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.25;
}

.crop-format small {
  color: var(--app-text-muted);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
}

.crop-format.is-active {
  border-color: var(--app-primary);
  background: var(--app-surface);
  color: var(--app-primary);
}

.crop-format.is-active small {
  color: var(--app-primary);
}

.crop-format:focus-visible {
  outline: 2px solid var(--app-primary);
  outline-offset: 2px;
}

.crop-zoom {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.crop-zoom-label {
  color: var(--app-text-muted);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.crop-zoom input {
  width: 100%;
  margin: 0;
  accent-color: var(--app-primary);
}
</style>
