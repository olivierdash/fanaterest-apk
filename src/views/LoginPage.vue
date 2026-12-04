<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Connexion</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-item>
        <ion-input v-model="email" type="email" label="Entrer votre email" label-placement="floating" />
      </ion-item>
      <ion-item>
        <ion-input v-model="password" type="password" label="Entrer votre mot de passe" label-placement="floating" />
      </ion-item>
      <ion-button expand="block" class="ion-margin-top" @click="seConnecter"> Se connecter </ion-button>
      <ion-button expand="block" fill="outline" @click="creerCompte"> Nouveau compte </ion-button>
      <p v-if="message">{{ message }}</p>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonPage,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter,
} from '@ionic/vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { login, register, translateAuthError } from '@/services/api';

const router = useRouter();

const email = ref('');
const password = ref('');
const message = ref('');

function resetForm() {
  email.value = '';
  password.value = '';
  message.value = '';
}

// La page peut être mise en cache : on efface les identifiants à chaque entrée.
onIonViewWillEnter(resetForm);

async function seConnecter() {
  try {
    await login(email.value, password.value);
    message.value = 'Connexion reussie entant que: ' + email.value;
    router.push({ name: 'Home' });
  } catch (erreur: any) {
    message.value = translateAuthError(erreur.code);
  }
}

async function creerCompte() {
  try {
    await register(email.value, password.value);
    message.value = 'Compte cree avec succes!';
  } catch (erreur: any) {
    message.value = translateAuthError(erreur.code);
  }
}
</script>
