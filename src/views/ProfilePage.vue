<template>
  <ion-page>
    <ion-content class="profile-content">
      <ion-refresher slot="fixed" @ionRefresh="actualiser">
        <ion-refresher-content />
      </ion-refresher>

      <div class="profile-page">
        <header class="profile-header">
          <button type="button" class="logout-btn" aria-label="Se déconnecter" @click="handleLogout">
            <ion-icon :icon="logOutOutline" />
          </button>

          <button type="button" class="avatar-button" aria-label="Modifier le profil" @click="openEditProfile">
            <ion-avatar class="profile-avatar">
              <img v-if="userInfo.photoURL" :src="userInfo.photoURL" alt="Photo de profil" />
              <span v-else class="avatar-initials">{{ initiales }}</span>
            </ion-avatar>
          </button>

          <h1 class="profile-name">{{ userInfo.displayName }}</h1>
          <p class="profile-email">{{ userInfo.email }}</p>

          <button type="button" class="edit-btn" @click="openEditProfile">
            <ion-icon :icon="createOutline" aria-hidden="true" />
            <span>Modifier le profil</span>
          </button>
        </header>

        <section class="stats-card" aria-label="Statistiques du profil">
          <div class="stat">
            <strong>{{ totalImages }}</strong>
            <span>Entrées</span>
          </div>
          <div class="stat">
            <strong>{{ totalFavoris }}</strong>
            <span>Favoris</span>
          </div>
        </section>

        <div class="profile-tabs" role="tablist" aria-label="Contenus du profil">
          <button
            id="tab-creations"
            type="button"
            role="tab"
            class="profile-tab"
            :class="{ 'is-active': ongletActif === 'creations' }"
            :aria-selected="ongletActif === 'creations'"
            :tabindex="ongletActif === 'creations' ? 0 : -1"
            aria-controls="panel-creations"
            @click="ongletActif = 'creations'"
          >
            Créations
          </button>
          <button
            id="tab-favoris"
            type="button"
            role="tab"
            class="profile-tab"
            :class="{ 'is-active': ongletActif === 'favoris' }"
            :aria-selected="ongletActif === 'favoris'"
            :tabindex="ongletActif === 'favoris' ? 0 : -1"
            aria-controls="panel-favoris"
            @click="ongletActif = 'favoris'"
          >
            Favoris
          </button>
        </div>

        <div v-if="ongletActif === 'creations'" id="panel-creations" role="tabpanel" aria-labelledby="tab-creations">
          <ProfileCreationsPanel
            :images="creations"
            :favorite-ids="favoriteIds"
            :loading="chargement"
            @select="ouvrirFiche"
            @toggle-favorite="basculer"
          />
        </div>

        <div v-else id="panel-favoris" role="tabpanel" aria-labelledby="tab-favoris">
          <ProfileFavoritesPanel
            :images="favoris"
            :favorite-ids="favoriteIds"
            :loading="chargement"
            @select="ouvrirFiche"
            @toggle-favorite="basculer"
          />
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonAvatar,
  IonContent,
  IonIcon,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  alertController,
  onIonViewWillEnter,
} from '@ionic/vue';
import { createOutline, logOutOutline } from 'ionicons/icons';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import ProfileCreationsPanel from '@/components/profile/ProfileCreationsPanel.vue';
import ProfileFavoritesPanel from '@/components/profile/ProfileFavoritesPanel.vue';
import { useProfileLibrary } from '@/composables/useProfileLibrary';
import { useRefresher } from '@/composables/useRefresher';
import {
  getCurrentUser,
  getCurrentUserInfo,
  logout,
  reloadCurrentUserInfo,
  updateDisplayName,
  type UserInfo,
} from '@/services/api';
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
const ongletActif = ref<'creations' | 'favoris'>('creations');

const { creations, favoris, favoriteIds, chargement, totalImages, totalFavoris, charger, basculer } =
  useProfileLibrary();

const initiales = computed(() => {
  const name = userInfo.value.displayName?.trim() || userInfo.value.email?.trim();
  if (!name) return '?';

  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
});

async function rafraichirTout() {
  const [info] = await Promise.all([reloadCurrentUserInfo(), charger()]);
  if (info) userInfo.value = info;
}

const actualiser = useRefresher(rafraichirTout);

onIonViewWillEnter(() => {
  rafraichirTout();
});

function ouvrirFiche(id: string) {
  router.push({ name: 'Detail', params: { id } });
}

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
.profile-content {
  --background: var(--app-bg);
}

.profile-page {
  --profile-tint: #e4dfff;

  width: 100%;
  max-width: var(--app-max-width);
  margin: 0 auto;
  padding: calc(16px + env(safe-area-inset-top)) 16px 32px;
  box-sizing: border-box;
}

.profile-header {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 0 8px;
  text-align: center;
}

.logout-btn {
  position: absolute;
  top: 8px;
  right: 0;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--app-text-muted);
  opacity: 0.65;
  cursor: pointer;
  transition:
    background 0.18s ease,
    opacity 0.18s ease;
}

.logout-btn:hover,
.logout-btn:focus-visible {
  background: var(--app-field);
  opacity: 1;
}

.logout-btn ion-icon {
  font-size: 22px;
}

.avatar-button {
  margin: 0 0 14px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.profile-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 110px;
  height: 110px;
  border: 3px solid var(--app-primary-light);
  box-shadow: var(--app-shadow-card);
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-name {
  margin: 0;
  color: var(--app-text-primary);
  font-size: 24px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.profile-email {
  margin: 4px 0 0;
  color: var(--app-text-muted);
  font-size: 14px;
  font-weight: 400;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.edit-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  max-width: 320px;
  height: 44px;
  margin-top: 18px;
  padding: 0 16px;
  border: 1.5px solid var(--app-primary);
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  color: var(--app-primary);
  font-family: var(--ion-font-family);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.18s ease;
}

.edit-btn:hover,
.edit-btn:focus-visible {
  background: var(--profile-tint);
}

.edit-btn ion-icon {
  font-size: 18px;
}

.stats-card {
  display: flex;
  align-items: stretch;
  margin: 18px 0 20px;
  padding: 16px 0;
  border-radius: var(--app-radius-lg);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
}

.stat {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat + .stat {
  border-left: 1px solid var(--app-border);
}

.stat strong {
  color: var(--app-primary);
  font-size: 20px;
  font-weight: 700;
  line-height: 1.2;
}

.stat span {
  color: var(--app-text-muted);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
}

.profile-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border-bottom: 1px solid var(--app-border);
}

.profile-tab {
  position: relative;
  padding: 12px 8px;
  border: 0;
  background: transparent;
  color: var(--app-text-muted);
  font-family: var(--ion-font-family);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.18s ease;
}

.profile-tab.is-active {
  color: var(--app-primary);
}

.profile-tab.is-active::after {
  content: '';
  position: absolute;
  right: 18%;
  bottom: -1px;
  left: 18%;
  height: 2px;
  border-radius: 2px;
  background: var(--app-primary);
}

@media (prefers-color-scheme: dark) {
  .profile-page {
    --profile-tint: rgba(139, 124, 255, 0.18);
  }
}

@media (prefers-reduced-motion: reduce) {
  .logout-btn,
  .edit-btn,
  .profile-tab {
    transition: none;
  }
}
</style>
