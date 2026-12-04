<template>
  <ion-page>
    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="actualiser">
        <ion-refresher-content />
      </ion-refresher>

      <div class="profile-header">
        <ion-avatar class="profile-avatar">
          <img v-if="userInfo.photoURL" :src="userInfo.photoURL" alt="Photo de profil" />
          <ion-icon v-else :icon="personOutline" class="default-avatar" />
        </ion-avatar>

        <h2 class="profile-name">{{ userInfo.displayName }}</h2>
        <p class="profile-email">{{ userInfo.email }}</p>

        <div class="profile-stats">
          <div class="stat">
            <strong>{{ totalImages }}</strong>
            <span>Entrées</span>
          </div>
          <div class="stat">
            <strong>{{ totalFavoris }}</strong>
            <span>Favoris</span>
          </div>
          <div class="stat">
            <strong>{{ memberSince }}</strong>
            <span>Membre</span>
          </div>
        </div>

        <ion-button expand="block" fill="outline" class="edit-btn" @click="openEditProfile">
          <ion-icon :icon="createOutline" slot="start" />
          Modifier le profil
        </ion-button>
      </div>

      <ion-list lines="full" class="nav-list">
        <ion-item button router-link="/tabs/profil/created" detail>
          <ion-icon :icon="gridOutline" slot="start" color="primary" />
          <ion-label>
            <h3>Mes créations</h3>
            <p>{{ totalImages }} entrée{{ totalImages > 1 ? 's' : '' }}</p>
          </ion-label>
        </ion-item>

        <ion-item button router-link="/tabs/profil/favorites" detail>
          <ion-icon :icon="heartOutline" slot="start" color="danger" />
          <ion-label>
            <h3>Mes favoris</h3>
            <p>{{ totalFavoris }} favori{{ totalFavoris > 1 ? 's' : '' }}</p>
          </ion-label>
        </ion-item>

        <ion-item button @click="handleLogout">
          <ion-icon :icon="logOutOutline" slot="start" color="medium" />
          <ion-label>
            <h3>Se déconnecter</h3>
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonAvatar,
  IonButton,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  alertController,
  onIonViewWillEnter,
} from '@ionic/vue';
import { createOutline, gridOutline, heartOutline, logOutOutline, personOutline } from 'ionicons/icons';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useRefresher } from '@/composables/useRefresher';
import {
  getCurrentUser,
  getCurrentUserInfo,
  getImagesByUser,
  logout,
  reloadCurrentUserInfo,
  updateDisplayName,
  type UserInfo,
} from '@/services/api';
import { formatMonthYear } from '@/utils/date';
import { notify } from '@/utils/notify';

const router = useRouter();

const DEFAULT_USER: UserInfo = {
  uid: '',
  email: 'Inconnu',
  displayName: 'Utilisateur',
  photoURL: null,
  creationTime: null,
};

const userInfo = ref<UserInfo>(getCurrentUserInfo() ?? DEFAULT_USER);
const totalImages = ref(0);
const totalFavoris = ref(0);

const memberSince = computed(() => formatMonthYear(userInfo.value.creationTime));

async function chargerCompteurs() {
  const user = getCurrentUser();
  if (!user) {
    totalImages.value = 0;
    totalFavoris.value = 0;
    return;
  }

  const images = await getImagesByUser(user.uid);
  totalImages.value = images.length;
  totalFavoris.value = images.filter((image) => image.isFavorite === true).length;
}

async function rafraichirTout() {
  const info = await reloadCurrentUserInfo();
  if (info) userInfo.value = info;

  await chargerCompteurs();
}

const actualiser = useRefresher(rafraichirTout);

onIonViewWillEnter(() => {
  rafraichirTout();
});

const openEditProfile = async () => {
  const alert = await alertController.create({
    header: 'Modifier le profil',
    inputs: [
      {
        name: 'displayName',
        type: 'text',
        placeholder: 'Nom affiché',
        value: getCurrentUser()?.displayName ?? '',
      },
    ],
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      {
        text: 'Enregistrer',
        handler: async (data) => {
          if (!data.displayName || !getCurrentUser()) return false;

          try {
            await updateDisplayName(data.displayName);
            await rafraichirTout();
            await notify('Profil mis à jour', { color: 'success' });
            return true;
          } catch (err: any) {
            await notify('Erreur : ' + err.message, { color: 'danger', duration: 2500 });
            return false;
          }
        },
      },
    ],
  });

  await alert.present();
};

const handleLogout = async () => {
  await logout();
  router.replace({ name: 'Login' });
};
</script>

<style scoped>
.profile-header {
  padding: 24px 16px 8px;
  text-align: center;
}
.profile-avatar {
  width: 110px;
  height: 110px;
  margin: 0 auto 12px;
  background: var(--ion-color-light);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--ion-color-light-shade);
}
.default-avatar {
  font-size: 64px;
  color: var(--ion-color-medium);
}
.profile-name {
  font-size: 20px;
  font-weight: 700;
  margin: 4px 0 2px;
}
.profile-email {
  font-size: 14px;
  color: var(--ion-color-medium);
  margin: 0 0 16px;
}
.profile-stats {
  display: flex;
  justify-content: center;
  gap: 36px;
  margin: 16px 0 20px;
}
.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.stat strong {
  font-size: 18px;
  font-weight: 700;
}
.stat span {
  font-size: 12px;
  color: var(--ion-color-medium);
  margin-top: 2px;
}
.edit-btn {
  max-width: 320px;
  margin: 0 auto;
}
.nav-list {
  margin-top: 16px;
}
.nav-list h3 {
  font-size: 16px;
  font-weight: 600;
}
.nav-list p {
  font-size: 13px;
  color: var(--ion-color-medium);
}
</style>
