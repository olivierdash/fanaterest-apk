<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>Accueil</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="deconneter">Déconnexion</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-fab slot="fixed" vertical="bottom" horizontal="end">
      <ion-fab-button @click="router.push({ name: 'Upload' })">
        <ion-icon :icon="add" />
      </ion-fab-button>
    </ion-fab>

    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="actualiser">
        <ion-refresher-content />
      </ion-refresher>

      <p v-if="chargement && images.length === 0" class="ion-padding">Chargement...</p>
      <p v-else-if="images.length === 0" class="ion-padding">Aucune image</p>

      <ion-list v-else>
        <ion-item v-for="image in images" :key="image.id" button @click="ouvrirFiche(image.id)">
          <ion-thumbnail slot="start">
            <img :src="image.imageUrl" />
          </ion-thumbnail>
          <ion-label>
            <h2>{{ image.titre }}</h2>
            <p>{{ image.auteur }}</p>
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonButton,
  IonButtons, IonList, IonItem, IonThumbnail, IonLabel,
  IonRefresher, IonRefresherContent, IonFab, IonFabButton, IonIcon
} from '@ionic/vue';
import { useRouter } from 'vue-router';
import { auth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { ref, onMounted } from 'vue';
import { collection, getDocs } from 'firebase/firestore';
import type { Image } from '@/types/images';
import { db } from '@/firebase';
import { add } from 'ionicons/icons';

const router = useRouter();
const images = ref<Image[]>([]);
const chargement = ref(true);

async function chargerImages() {
  chargement.value = true;
  try {
    const result = await getDocs(collection(db, 'images'));
    images.value = result.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<Image, 'id'>),
    }));
  } finally {
    chargement.value = false;
  }
}

async function actualiser(event: CustomEvent) {
  await chargerImages();
  (event.target as HTMLIonRefresherElement).complete();
}

async function deconneter() {
  await signOut(auth);
  router.push({ name: "Login" });
}

function ouvrirFiche(id: string) {
  router.push({ name: 'Detail', params: { id } });
}

function televerser() {
  router.push({ name: 'Upload' });
}

onMounted(chargerImages);
</script>

<style scoped>
#container {
  text-align: center;

  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
}

#container strong {
  font-size: 20px;
  line-height: 26px;
}

#container p {
  font-size: 16px;
  line-height: 22px;

  color: #8c8c8c;

  margin: 0;
}

#container a {
  text-decoration: none;
}
</style>
