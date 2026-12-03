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
                        <img :src="imagePreview" alt="">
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
import { ref } from 'vue';
import {
    IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
    IonButton, IonItem, IonLabel, IonInput, IonTextarea, IonIcon, IonSpinner,
    IonText
} from '@ionic/vue';
import { cameraOutline, trashOutline } from 'ionicons/icons';
import type { ImageForm } from '@/types/pinterest';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { useRouter } from 'vue-router';
import { addDoc, collection } from 'firebase/firestore';
import { auth, db } from '@/firebase';
import { uploadImage } from '@/services/api';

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
            source: CameraSource.Prompt
        });

        if (photo && photo.dataUrl) {
            imagePreview.value = photo.dataUrl;
            form.value.image = await fetch(photo.dataUrl)
                .then(res => res.blob())
                .then(blob => new File([blob], 'image.jpg', { type: blob.type }));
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
    if (!form.value.image) {
        erreur.value = 'Choisissez une image';
        return;
    }
    if (!form.value.image.type.startsWith('image/')) {
        erreur.value = 'Le fichier doit être une image';
        return;
    }
    if (form.value.image.size > 5 * 1024 * 1024) {
        erreur.value = 'Image trop lourde (5 Mo maximum)';
        return;
    }

    const utilisateur = auth.currentUser;
    if (!utilisateur?.email) {
        erreur.value = 'Vous devez être connecté';
        return;
    }

    isSubmitting.value = true;
    try {
        const imageUrl = await uploadImage(form.value.image);
        await addDoc(collection(db, 'images'), {
            titre: form.value.title,
            description: form.value.description,
            imageUrl,
            auteur: utilisateur.email,
            date: Date.now(),
        });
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