<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>Blank</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-list>
        <ion-item v-for="image in images" :key="image.id">
          <ion-thumbnail slot="start">
            <img :src="image.imageUrl" />
          </ion-thumbnail>
          <ion-label>
            <h2>{{ image.titre }}</h2>
            <p>{{ image.description }}</p>
            <p>{{ image.auteur }}</p>
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-content> </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonButton } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { auth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { ref, onMounted } from 'vue';
import { collection, getDocs } from 'firebase/firestore';
import type { Image } from '@/types/images';
import { db } from '@/firebase';

const router = useRouter();
const images = ref<Image[]>([]);

async function chargerImages() {
  const result = await getDocs(collection(db, 'images'));
  images.value = result.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<Image, 'id'>),
  }));
}

async function deconneter() {
  await signOut(auth);
  router.push({ name: "Login" });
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
