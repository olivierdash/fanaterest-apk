<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Connexion</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding login-content">
      <div class="login-screen">
        <ion-item class="field-item">
          <ion-input
            v-model="email"
            type="email"
            label="Entrer votre email"
            label-placement="stacked"
            autocomplete="email"
          />
        </ion-item>
        <ion-item class="field-item">
          <ion-input
            v-model="password"
            type="password"
            label="Entrer votre mot de passe"
            label-placement="stacked"
            autocomplete="current-password"
          />
        </ion-item>

        <ion-button expand="block" class="btn-primary login-action" @click="seConnecter"> Se connecter </ion-button>
        <ion-button expand="block" class="btn-coral login-action" @click="creerCompte"> Nouveau compte </ion-button>

        <p v-if="message" class="login-message" role="status">{{ message }}</p>
      </div>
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

onIonViewWillEnter(resetForm);

async function seConnecter() {
  try {
    await login(email.value, password.value);
    message.value = 'Connexion reussie en tant que: ' + email.value;
    router.push({ name: 'Home' });
  } catch (erreur: any) {
    message.value = translateAuthError(erreur.code);
  }
}

async function creerCompte() {
  try {
    await register(email.value, password.value);
    await router.replace({ name: 'ProfileSetup' });
  } catch (erreur: any) {
    message.value = translateAuthError(erreur.code);
  }
}
</script>

<style scoped>
.login-content {
  --background: var(--app-bg);
}

.login-content::part(scroll) {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.login-screen {
  width: 100%;
  max-width: var(--app-max-width);
  margin: 0 auto;
}

.field-item {
  margin-bottom: 24px;
}

.field-item :deep(.label-text-wrapper) {
  margin-bottom: 12px;
}

.login-action {
  margin: 16px 0 0;
}

.login-message {
  margin: 24px 2px 0;
  color: var(--app-text-body);
  font-size: 13px;
  font-weight: 500;
}
</style>
