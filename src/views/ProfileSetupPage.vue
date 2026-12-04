<template>
  <ion-page>
    <ion-content class="setup-content">
      <div class="setup-page">
        <button type="button" class="skip-link" :disabled="enregistrement" @click="passer">Passer</button>

        <header class="setup-header">
          <h1 class="setup-title">Votre photo de profil</h1>
          <p class="setup-subtitle">
            Ajoutez un visage à votre journal. C’est facultatif et vous pourrez la modifier plus tard depuis votre
            profil.
          </p>
        </header>

        <AvatarPhotoPicker
          :photo-url="null"
          :initials="initiales"
          bouton="Choisir une photo"
          :disabled="enregistrement"
          @select="photoFile = $event"
        />

        <p v-if="erreur" class="setup-error" role="alert">{{ erreur }}</p>

        <div class="setup-actions">
          <button type="button" class="continue-btn" :disabled="!photoFile || enregistrement" @click="enregistrer">
            <ion-spinner v-if="enregistrement" name="crescent" />
            <span v-else>Continuer</span>
          </button>
          <button type="button" class="later-btn" :disabled="enregistrement" @click="passer">
            Passer pour le moment
          </button>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage, IonSpinner } from '@ionic/vue';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import AvatarPhotoPicker from '@/components/profile/AvatarPhotoPicker.vue';
import { getCurrentUserInfo, updateProfilePhoto } from '@/services/api';
import { notify } from '@/utils/notify';

const router = useRouter();

const photoFile = ref<File | null>(null);
const enregistrement = ref(false);
const erreur = ref('');
const userInfo = getCurrentUserInfo();

const initiales = computed(() => {
  const name = userInfo?.displayName?.trim() || userInfo?.email?.trim();
  if (!name) return '?';

  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
});

function passer() {
  if (enregistrement.value) return;
  router.replace({ name: 'Home' });
}

async function enregistrer() {
  if (!photoFile.value || enregistrement.value) return;

  enregistrement.value = true;
  erreur.value = '';

  try {
    await updateProfilePhoto(photoFile.value);
    await notify('Photo de profil enregistrée', { color: 'success' });
    router.replace({ name: 'Home' });
  } catch (error: any) {
    erreur.value = error?.message || "Impossible d'enregistrer la photo de profil.";
    await notify(erreur.value, { color: 'danger', duration: 2500 });
  } finally {
    enregistrement.value = false;
  }
}
</script>

<style scoped>
.setup-content {
  --background: var(--app-bg);
}

.setup-page {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: var(--app-max-width);
  min-height: 100%;
  margin: 0 auto;
  padding: calc(24px + env(safe-area-inset-top)) 16px calc(32px + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.skip-link {
  align-self: flex-end;
  min-height: 40px;
  padding: 0 4px;
  border: 0;
  background: transparent;
  color: var(--app-text-muted);
  font-family: var(--ion-font-family);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.skip-link:disabled {
  cursor: default;
  opacity: 0.5;
}

.setup-header {
  margin: 20px 0 32px;
  text-align: center;
}

.setup-title {
  margin: 0;
  color: var(--app-text-primary);
  font-size: 26px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.setup-subtitle {
  max-width: 300px;
  margin: 12px auto 0;
  color: var(--app-text-body);
  font-size: 14px;
  line-height: 1.5;
}

.setup-error {
  margin: 18px 0 0;
  color: var(--app-danger, #e5484d);
  font-size: 13px;
  line-height: 1.4;
  text-align: center;
}

.setup-actions {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 10px;
  width: 100%;
  margin-top: auto;
  padding-top: 40px;
}

.continue-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 52px;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: var(--app-primary);
  color: #ffffff;
  font-family: var(--ion-font-family);
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.18s ease,
    opacity 0.18s ease;
}

.continue-btn:hover:not(:disabled),
.continue-btn:focus-visible:not(:disabled) {
  background: var(--ion-color-primary-shade);
}

.continue-btn:disabled {
  cursor: default;
  opacity: 0.45;
}

.continue-btn ion-spinner {
  width: 20px;
  height: 20px;
  color: #ffffff;
}

.later-btn {
  min-height: 46px;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: transparent;
  color: var(--app-primary);
  font-family: var(--ion-font-family);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}

.later-btn:hover:not(:disabled),
.later-btn:focus-visible:not(:disabled) {
  background: rgba(91, 76, 219, 0.08);
}

.later-btn:disabled {
  cursor: default;
  opacity: 0.5;
}

@media (prefers-color-scheme: dark) {
  .later-btn:hover:not(:disabled),
  .later-btn:focus-visible:not(:disabled) {
    background: rgba(139, 124, 255, 0.18);
  }
}

@media (prefers-reduced-motion: reduce) {
  .continue-btn {
    transition: none;
  }
}
</style>
