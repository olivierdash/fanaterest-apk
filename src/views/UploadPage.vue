<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Uploader une image</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="router.back()">Fermer</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <form @submit.prevent="submitForm">
        <ion-item>
          <ion-label position="stacked">Titre</ion-label>
          <ion-input v-model.trim="form.title" type="text" placeholder="Entrez un titre"></ion-input>
        </ion-item>
        <ion-item>
          <ion-label position="stacked">Description</ion-label>
          <ion-textarea v-model="form.description" placeholder="Entrez une description" :rows="4" auto-grow>
          </ion-textarea>
        </ion-item>

        <ion-item lines="none">
          <ion-label position="stacked">Image</ion-label>
        </ion-item>

        <div class="image-upload">
          <div v-if="imagePreview" class="preview">
            <img :src="imagePreview" alt="" />
            <ion-button fill="clear" color="danger" size="small" @click="removeImage">
              <ion-icon :icon="trashOutline"></ion-icon>
            </ion-button>
          </div>

          <ion-button expand="block" fill="outline" @click="pickImage">
            <ion-icon slot="start" :icon="cameraOutline" />Choisir une image
          </ion-button>
        </div>
        <ion-text v-if="erreur" color="danger">
          <p>{{ erreur }}</p>
        </ion-text>
        <ion-button expand="block" type="submit" class="ion-margin-top">
          <ion-spinner v-if="isSubmitting" name="crescent"></ion-spinner>
          <span v-else>Enregistrer</span>
        </ion-button>
      </form>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonPage,
  IonSpinner,
  IonText,
  IonTextarea,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter,
} from '@ionic/vue';
import { cameraOutline, trashOutline } from 'ionicons/icons';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { createImage, getCurrentUser } from '@/services/api';
import type { ImageForm } from '@/types/pinterest';

const form = ref<ImageForm>({ title: '', description: '', image: null });
const isSubmitting = ref(false);
const imagePreview = ref<string | null>(null);
const erreur = ref('');
const router = useRouter();

async function pickImage() {
  try {
    const photo = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Prompt,
    });

    if (photo && photo.dataUrl) {
      imagePreview.value = photo.dataUrl;
      form.value.image = await fetch(photo.dataUrl)
        .then((res) => res.blob())
        .then((blob) => new File([blob], 'image.jpg', { type: blob.type }));
    }
  } catch (error) {
    console.error('Error picking image:', error);
  }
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

function removeImage() {
  form.value.image = null;
  imagePreview.value = null;
}

function resetForm() {
  form.value = { title: '', description: '', image: null };
  imagePreview.value = null;
  erreur.value = '';
}

// La page peut rester en cache : on repart d'un formulaire vide à chaque entrée.
onIonViewWillEnter(resetForm);
</script>

<style scoped>
.image-upload {
  margin: 12px 0;
}

.preview {
  position: relative;
  display: inline-block;
}

.preview img {
  width: 100%;
  max-height: 240px;
  object-fit: cover;
  border-radius: 8px;
}

.preview ion-button {
  position: absolute;
  top: 4px;
  right: 4px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
}
</style>
