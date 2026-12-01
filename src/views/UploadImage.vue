<template>
    <ion-page>
        <ion-header>
            <ion-toolbar>
                <ion-title>Uploader une image</ion-title>
            </ion-toolbar>
            <ion-buttons slot="end">
                <ion-button @click="modalController.dismiss(null, 'cancel')">Fermer</ion-button>
            </ion-buttons>
        </ion-header>

        <ion-content class="ion-padding">
            <form @submit.prevent="submitForm">
                <ion-item>
                    <ion-label position="stacked">Titre</ion-label>
                    <ion-input v-model.trim="form.title" type="text" placeholder="Entrez un titre"></ion-input>
                </ion-item>
                <ion-item>
                    <ion-label position="stacked" >Description</ion-label>
                    <ion-textarea v-model="form.description"
                    placeholder="Entrez une description" :rows="4"
                    auto-grow
                    >
                        
                    </ion-textarea>
                </ion-item>

                <ion-item lines="none">
                    <ion-label position="stacked">Image</ion-label>
                </ion-item>

                <div class="image-upload">
                    <div v-if="imagePreview" class="preview">
                        <img :src="imagePreview" alt="">
                        <ion-button fill="clear" color="danger" size="small" @click="removeImage">
                            <ion-icon :icon="trashOutline" ></ion-icon>
                        </ion-button>
                    </div>

                    <ion-button expand="block" fill="outline" @click="pickImage">
                        <ion-icon slot="start" :icon="cameraOutline" >Choisir une image</ion-icon>
                    </ion-button>
                </div>

                <ion-button expand="block" type="submit" class="ion-margin-top" >
                    <ion-spinner v-if="isSubmitting" name="crescent"></ion-spinner>
                    <span v-else >Enregistrer</span>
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
  modalController,
} from '@ionic/vue';
import { cameraOutline, trashOutline } from 'ionicons/icons';
import { ImageData } from '@/types/pinterest';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

const form = ref<ImageData>({title: '', description: '', image: null});
const isSubmitting = ref(false);
const imagePreview = ref<string | null>(null);

async function pickImage(){
    try {
        const photo = await Camera.getPhoto({
            quality: 90,
            allowEditing: true,
            resultType: CameraResultType.DataUrl,
            source: CameraSource.Prompt
        });

        if(photo && photo.dataUrl){
            imagePreview.value = photo.dataUrl;
            form.value.image = await fetch(photo.dataUrl)
                .then(res => res.blob())
                .then(blob => new File([blob], 'image.jpg', { type: blob.type }));
        }

    } catch (error) {
        console.error('Error picking image:', error);
    }
}

function convertDataUrlToFile(dataUrl: string, filename: string): File {
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
}

async function submitForm() {
    isSubmitting.value = true;

    try {
        /* 
        Envoyer les données du formulaire à votre backend ou à l'API
        */
       await modalController.dismiss({ saved: true }, 'confirm');
    }catch (error) {
        console.error('Error submitting form:', error);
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