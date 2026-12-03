<template>
    <ion-page>
        <ion-header>
            <ion-toolbar>
                <ion-buttons slot="start">
                    <ion-back-button default-href="/home" />
                </ion-buttons>
                <ion-title>Détail</ion-title>
            </ion-toolbar>
        </ion-header>

        <ion-content>
            <p v-if="chargement" class="ion-padding">Chargement...</p>
            <p v-else-if="!image" class="ion-padding">Image introuvable</p>

            <ion-card v-else>
                <img :src="image.imageUrl" :alt="image.titre" />
                <ion-card-header>
                    <ion-card-title>{{ image.titre }}</ion-card-title>
                    <ion-card-subtitle>{{ image.auteur }} · {{ dateAffichee }}</ion-card-subtitle>
                </ion-card-header>
                <ion-card-content>{{ image.description }}</ion-card-content>
            </ion-card>
        </ion-content>
    </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import {
    IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
    IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
} from '@ionic/vue';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/firebase';
import type { Image } from '@/types/images';

const route = useRoute();
const image = ref<Image | null>(null);
const chargement = ref(true);

const dateAffichee = computed(() =>
    image.value ? new Date(image.value.date).toLocaleDateString('fr-FR') : ''
);

async function chargerImage() {
    const id = route.params.id as string;
    const snapshot = await getDoc(doc(db, 'images', id));
    if (snapshot.exists()) {
        image.value = { id: snapshot.id, ...(snapshot.data() as Omit<Image, 'id'>) };
    }
    chargement.value = false;
}

onMounted(chargerImage);
</script>
<style scoped>
ion-card img {
    width: 100%;
    max-height: 400px;
    object-fit: cover;
}
</style>