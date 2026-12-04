<template>
  <ion-page>
    <ion-header class="upload-header">
      <ion-toolbar>
        <div class="upload-header-inner">
          <button type="button" class="close-btn" aria-label="Fermer" @click="fermer">
            <ion-icon :icon="close" />
          </button>

          <h1 class="upload-title">Nouvelle entrée</h1>

          <span class="header-spacer" aria-hidden="true" />
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="upload-content">
      <form id="upload-form" class="upload-screen" @submit.prevent="submitForm">
        <button
          type="button"
          class="photo-zone"
          :class="{ 'has-image': imagePreview }"
          :style="photoZoneStyle"
          :aria-label="imagePreview ? 'Changer la photo' : 'Ajouter une photo'"
          @click="ouvrirChoixSource"
        >
          <template v-if="imagePreview">
            <img :src="imagePreview" alt="Aperçu de la photo sélectionnée" />
            <span class="frame-badge">{{ cadreLabel }}</span>
            <span class="edit-photo" aria-hidden="true">
              <ion-icon :icon="pencilOutline" />
            </span>
          </template>
          <template v-else>
            <ion-icon :icon="cameraOutline" class="photo-icon" aria-hidden="true" />
            <span class="photo-text">Ajouter une photo</span>
          </template>
        </button>

        <button v-if="imagePreview" type="button" class="recrop-btn" @click="ouvrirRecadrage">
          <ion-icon :icon="cropOutline" aria-hidden="true" />
          <span>Recadrer</span>
        </button>

        <div class="field">
          <label for="upload-title" class="field-label">Titre</label>
          <input
            id="upload-title"
            v-model.trim="form.title"
            class="field-control title-input"
            type="text"
            placeholder="Donnez un titre à votre photo"
            autocomplete="off"
          />
        </div>

        <div class="field">
          <label for="upload-description" class="field-label">Description</label>
          <textarea
            id="upload-description"
            ref="descriptionRef"
            v-model="form.description"
            class="field-control description-input"
            rows="4"
            maxlength="500"
            placeholder="Racontez l'histoire de cette photo..."
            @input="autoGrow"
          />
          <span class="counter">{{ form.description.length }} / 500</span>
        </div>

        <p v-if="erreur" class="error">{{ erreur }}</p>
      </form>
    </ion-content>

    <ion-footer class="upload-footer">
      <div class="upload-footer-inner">
        <button type="submit" form="upload-form" class="publish-btn" :disabled="!peutPublier" :aria-busy="isSubmitting">
          <ion-spinner v-if="isSubmitting" name="crescent" />
          <span v-else>Publier</span>
        </button>
      </div>
    </ion-footer>

    <ImageCropModal
      :is-open="cropOuvert"
      :source="photoSource"
      :initial-frame="form.frame"
      @cancel="annulerRecadrage"
      @confirm="surRecadrage"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import {
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonPage,
  IonSpinner,
  IonToolbar,
  actionSheetController,
  onIonViewWillEnter,
} from '@ionic/vue';
import { cameraOutline, close, cropOutline, imagesOutline, pencilOutline } from 'ionicons/icons';
import { computed, nextTick, onBeforeUnmount, ref } from 'vue';
import { useRouter } from 'vue-router';

import ImageCropModal from '@/components/upload/ImageCropModal.vue';
import { DEFAULT_IMAGE_FRAME, getImageFrame, type ImageFrame } from '@/constants/imageFrames';
import { createImage, getCurrentUser } from '@/services/api';
import type { ImageForm } from '@/types/images';

const router = useRouter();

const form = ref<ImageForm>({ title: '', description: '', image: null, frame: DEFAULT_IMAGE_FRAME });
const isSubmitting = ref(false);
const imagePreview = ref<string | null>(null);
const photoSource = ref<string | null>(null);
const sourceAvantRecadrage = ref<string | null>(null);
const cropOuvert = ref(false);
const erreur = ref('');
const descriptionRef = ref<HTMLTextAreaElement | null>(null);

const photoZoneStyle = computed(() => {
  if (!imagePreview.value) return undefined;

  const frame = getImageFrame(form.value.frame);
  return {
    aspectRatio: frame.css,
    width: `min(100%, ${Math.round(320 * frame.ratio)}px)`,
  };
});
const cadreLabel = computed(() => getImageFrame(form.value.frame).shortLabel);
const peutPublier = computed(() => Boolean(form.value.image && form.value.title.trim()) && !isSubmitting.value);

async function ouvrirChoixSource() {
  const actionSheet = await actionSheetController.create({
    header: imagePreview.value ? 'Changer la photo' : 'Ajouter une photo',
    backdropDismiss: true,
    buttons: [
      {
        text: 'Prendre une photo',
        icon: cameraOutline,
        data: { source: CameraSource.Camera },
      },
      {
        text: 'Choisir dans la galerie',
        icon: imagesOutline,
        data: { source: CameraSource.Photos },
      },
    ],
  });

  await actionSheet.present();

  const { data, role } = await actionSheet.onDidDismiss<{ source?: CameraSource }>();
  if (role === 'backdrop' || role === 'cancel' || !data?.source) return;

  await choisirPhoto(data.source);
}

async function choisirPhoto(source: CameraSource) {
  try {
    const photo = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source,
    });

    if (!photo?.dataUrl) return;

    sourceAvantRecadrage.value = photoSource.value;
    photoSource.value = photo.dataUrl;
    cropOuvert.value = true;
    erreur.value = '';
  } catch (error) {
    console.error('Error picking image:', error);
  }
}

function ouvrirRecadrage() {
  if (!photoSource.value) return;

  sourceAvantRecadrage.value = photoSource.value;
  cropOuvert.value = true;
}

function annulerRecadrage() {
  // Fermeture déjà prise en charge (ex. « did-dismiss » après « Utiliser » ou « Annuler »).
  if (!cropOuvert.value) return;

  cropOuvert.value = false;
  photoSource.value = sourceAvantRecadrage.value;
  sourceAvantRecadrage.value = null;
}

function surRecadrage({ file, frame }: { file: File; frame: ImageFrame }) {
  revoquerApercu();
  imagePreview.value = URL.createObjectURL(file);
  form.value.image = file;
  form.value.frame = frame;
  cropOuvert.value = false;
  sourceAvantRecadrage.value = null;
  erreur.value = '';
}

function revoquerApercu() {
  if (imagePreview.value?.startsWith('blob:')) {
    URL.revokeObjectURL(imagePreview.value);
  }
}

function autoGrow() {
  const textarea = descriptionRef.value;
  if (!textarea) return;

  textarea.style.height = 'auto';
  textarea.style.height = `${Math.max(120, textarea.scrollHeight + 3)}px`;
}

async function submitForm() {
  erreur.value = '';

  if (!form.value.title) {
    erreur.value = 'Le titre est obligatoire';
    return;
  }

  const image = form.value.image;
  if (!image) {
    erreur.value = 'Choisissez une image';
    return;
  }
  if (!image.type.startsWith('image/')) {
    erreur.value = 'Le fichier doit être une image';
    return;
  }
  if (image.size > 5 * 1024 * 1024) {
    erreur.value = 'Image trop lourde (5 Mo maximum)';
    return;
  }
  if (!getCurrentUser()) {
    erreur.value = 'Vous devez être connecté';
    return;
  }

  isSubmitting.value = true;
  try {
    await createImage({
      titre: form.value.title,
      description: form.value.description,
      image,
      frame: form.value.frame,
    });
    resetForm();
    await router.replace({ name: 'Home' });
  } catch (e) {
    console.error('Error submitting form:', e);
    erreur.value = "L'enregistrement a échoué, réessayez";
  } finally {
    isSubmitting.value = false;
  }
}

function resetForm() {
  revoquerApercu();
  form.value = { title: '', description: '', image: null, frame: DEFAULT_IMAGE_FRAME };
  imagePreview.value = null;
  photoSource.value = null;
  sourceAvantRecadrage.value = null;
  cropOuvert.value = false;
  erreur.value = '';

  nextTick(() => {
    if (descriptionRef.value) descriptionRef.value.style.height = '';
  });
}

function fermer() {
  if (window.history.state?.back) {
    router.back();
  } else {
    router.replace({ name: 'Home' });
  }
}

onBeforeUnmount(revoquerApercu);

// La page peut rester en cache : on repart d'un formulaire vide à chaque entrée.
onIonViewWillEnter(resetForm);
</script>

<style scoped>
.upload-content {
  --background: var(--app-bg);
}

.upload-header {
  box-shadow: none;
}

.upload-header ion-toolbar {
  --background: var(--app-bg);
  --border-width: 0;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 8px;
  --padding-bottom: 8px;
  --min-height: 0;
}

.upload-header-inner {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) 40px;
  align-items: center;
  width: 100%;
  max-width: var(--app-max-width);
  margin: 0 auto;
  padding: 0 16px;
  box-sizing: border-box;
}

.close-btn {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--app-field);
  color: var(--app-text-body);
  cursor: pointer;
  transition:
    background 0.18s ease,
    color 0.18s ease;
}

.close-btn:hover,
.close-btn:focus-visible {
  background: var(--app-border);
  color: var(--app-text-primary);
}

.close-btn ion-icon {
  font-size: 22px;
}

.upload-title {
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

.header-spacer {
  display: block;
  width: 40px;
  height: 40px;
}

.upload-screen {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: var(--app-max-width);
  margin: 0 auto;
  padding: 16px 16px 24px;
  box-sizing: border-box;
}

.photo-zone {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 240px;
  padding: 0;
  overflow: hidden;
  box-sizing: border-box;
  border: 1.5px dashed var(--app-border);
  border-radius: 24px;
  background: var(--app-field);
  color: var(--app-text-muted);
  font-family: var(--ion-font-family);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background 0.18s ease,
    border-color 0.18s ease;
}

.photo-zone:hover,
.photo-zone:focus-visible {
  background: var(--app-border);
}

.photo-zone.has-image {
  align-self: center;
  height: auto;
  border-color: transparent;
  background: var(--app-field);
}

.photo-zone.has-image:hover,
.photo-zone.has-image:focus-visible {
  background: var(--app-field);
}

.photo-zone img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo-icon {
  font-size: 40px;
}

.photo-text {
  font-size: 15px;
  font-weight: 500;
}

.edit-photo {
  position: absolute;
  right: 12px;
  bottom: 12px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #ffffff;
  color: var(--app-text-primary);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
  pointer-events: none;
}

.edit-photo ion-icon {
  font-size: 18px;
}

.frame-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 8px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.62);
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  pointer-events: none;
}

.recrop-btn {
  display: inline-flex;
  align-items: center;
  align-self: center;
  gap: 6px;
  margin-top: -4px;
  padding: 8px 14px;
  border: 0;
  border-radius: 999px;
  background: var(--app-surface);
  color: var(--app-primary);
  font-family: var(--ion-font-family);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
  box-shadow: var(--app-shadow-card);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.recrop-btn ion-icon {
  font-size: 17px;
}

.recrop-btn:focus-visible {
  outline: 2px solid var(--app-primary);
  outline-offset: 2px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  padding-left: 2px;
  color: var(--app-text-muted);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1.3;
  text-transform: uppercase;
}

.field-control {
  width: 100%;
  box-sizing: border-box;
  border: 1.5px solid transparent;
  border-radius: 12px;
  background: var(--app-field);
  color: var(--app-text-primary);
  font-family: var(--ion-font-family);
  font-size: 15px;
  font-weight: 400;
  outline: 0;
  transition:
    background 0.18s ease,
    border-color 0.18s ease,
    box-shadow 0.18s ease;
}

.field-control::placeholder {
  color: var(--app-text-muted);
}

.field-control:focus {
  border-color: var(--app-primary);
  background: var(--app-surface);
  box-shadow: 0 0 0 3px rgba(91, 76, 219, 0.12);
}

.title-input {
  height: 52px;
  padding: 0 14px;
}

.description-input {
  min-height: 120px;
  padding: 14px;
  overflow: hidden;
  line-height: 1.5;
  resize: none;
}

.counter {
  align-self: flex-end;
  color: var(--app-text-muted);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
}

.error {
  margin: 0;
  color: var(--ion-color-danger);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
}

.upload-footer {
  background: var(--app-bg);
  box-shadow: none;
}

.upload-footer::before {
  display: none;
}

.upload-footer-inner {
  width: 100%;
  max-width: var(--app-max-width);
  margin: 0 auto;
  padding: 12px 16px 16px;
  box-sizing: border-box;
}

.publish-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 52px;
  padding: 0 16px;
  border: 0;
  border-radius: 12px;
  background: var(--app-field);
  color: var(--app-text-muted);
  font-family: var(--ion-font-family);
  font-size: 16px;
  font-weight: 600;
  cursor: not-allowed;
  transition:
    background 0.18s ease,
    box-shadow 0.18s ease,
    color 0.18s ease;
}

.publish-btn:not(:disabled) {
  background: var(--app-primary);
  color: #ffffff;
  box-shadow: 0 6px 16px rgba(91, 76, 219, 0.24);
  cursor: pointer;
}

.publish-btn:not(:disabled):hover,
.publish-btn:not(:disabled):focus-visible {
  background: var(--ion-color-primary-shade);
}

@media (prefers-reduced-motion: reduce) {
  .close-btn,
  .photo-zone,
  .field-control,
  .publish-btn {
    transition: none;
  }
}
</style>
