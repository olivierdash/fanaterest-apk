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
                <ion-input v-model="password" type="password" label="Entrer votre mot de passe"
                    label-placement="floating" />
            </ion-item>
            <ion-button expand="block" class="ion-margin-top" @click="seConnecter">
                Se connecter
            </ion-button>
            <ion-button expand="block" fill="outline" @click="creerCompte">
                Nouveau compte
            </ion-button>
            <p v-if="message">{{ message }}</p>
        </ion-content>
    </ion-page>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import { auth } from "@/firebase";

import {
    IonPage, IonHeader, IonToolbar, IonTitle
    , IonContent, IonItem, IonInput, IonButton
} from '@ionic/vue';

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
} from 'firebase/auth';

const email = ref("");
const password = ref("");
const message = ref("");

async function seConnecter() {
    try {
        await signInWithEmailAndPassword(auth, email.value, password.value);
        message.value = "Connexion reussie entant que: " + email.value;
    } catch (erreur: any) {
        message.value = "Erreur: " + erreur.code;
    }
}

async function creerCompte() {
    try {
        await createUserWithEmailAndPassword(auth, email.value, password.value);
        message.value = "Compte cree avec succes!";
    } catch (erreur: any) {
        message.value = "Erreur" + erreur.code;
    }
}
</script>