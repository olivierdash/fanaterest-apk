<template>
  <ion-modal :is-open="isOpen" class="edit-profile-modal" :backdrop-dismiss="false" @did-dismiss="emit('cancel')">
    <ion-header class="edit-header">
      <ion-toolbar>
        <div class="edit-header-inner">
          <button type="button" class="header-action" :disabled="enregistrement" @click="emit('cancel')">
            Annuler
          </button>

          <h1 class="edit-title">Modifier le profil</h1>

          <button
            type="button"
            class="header-action header-action--primary"
            :disabled="!nom.trim() || enregistrement"
            @click="enregistrer"
          >
            <ion-spinner v-if="enregistrement" name="crescent" />
            <span v-else>Enregistrer</span>
          </button>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="edit-content">
      <div class="edit-body">
        <AvatarPhotoPicker
          ref="pickerRef"
          :photo-url="photoUrl"
          :initials="initials"
          :disabled="enregistrement"
          @select="photoFile = $event"
        />

        <p class="avatar-hint">Touchez « Changer la photo » pour choisir une nouvelle image.</p>

        <label class="field">
          <span class="field-label">Nom affiché</span>
          <input
            v-model="nom"
            type="text"
            class="field-input"
            autocomplete="name"
            placeholder="Votre nom"
            :disabled="enregistrement"
            @keyup.enter="enregistrer"
          />
        </label>

        <p v-if="erreur" class="edit-error" role="alert">{{ erreur }}</p>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { IonContent, IonHeader, IonModal, IonSpinner, IonToolbar } from '@ionic/vue';
import { ref, watch } from 'vue';

import AvatarPhotoPicker from '@/components/profile/AvatarPhotoPicker.vue';
import { updateDisplayName, updateProfilePhoto } from '@/services/api';
import { notify } from '@/utils/notify';

const props = defineProps<{
  isOpen: boolean;
  displayName: string;
  photoUrl: string | null;
  initials: string;
}>();

const emit = defineEmits<{
  cancel: [];
  saved: [];
}>();

const pickerRef = ref<InstanceType<typeof AvatarPhotoPicker> | null>(null);
const nom = ref(props.displayName);
const photoFile = ref<File | null>(null);
const enregistrement = ref(false);
const erreur = ref('');

watch(
  () => props.isOpen,
  (ouvert) => {
    if (!ouvert) return;

    nom.value = props.displayName;
    photoFile.value = null;
    erreur.value = '';
    pickerRef.value?.reset();
  },
);

async function enregistrer() {
  const nomNettoye = nom.value.trim();
  if (!nomNettoye || enregistrement.value) return;

  enregistrement.value = true;
  erreur.value = '';

  try {
    const nomModifie = nomNettoye !== props.displayName;

    if (nomModifie) {
      await updateDisplayName(nomNettoye);
    }
    if (photoFile.value) {
      await updateProfilePhoto(photoFile.value);
    }

    if (nomModifie || photoFile.value) {
      await notify('Profil mis à jour', { color: 'success' });
    }

    emit('saved');
  } catch (error: any) {
    erreur.value = error?.message || 'Impossible de mettre à jour le profil.';
    await notify(erreur.value, { color: 'danger', duration: 2500 });
  } finally {
    enregistrement.value = false;
  }
}
</script>

<style scoped>
.edit-profile-modal {
  --width: min(100%, var(--app-max-width));
  --height: 100%;
  --border-radius: 0;
  --backdrop-opacity: 0.4;
}

.edit-header {
  box-shadow: none;
}

.edit-header ion-toolbar {
  --background: var(--app-bg);
  --border-width: 0;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 8px;
  --padding-bottom: 8px;
  --min-height: 0;
}

.edit-header-inner {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr) 92px;
  align-items: center;
  width: 100%;
  padding: 0 12px;
  box-sizing: border-box;
}

.edit-title {
  margin: 0;
  overflow: hidden;
  color: var(--app-text-primary);
  font-size: 17px;
  font-weight: 700;
  line-height: 1.2;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-action {
  min-height: 44px;
  padding: 0 4px;
  border: 0;
  background: transparent;
  color: var(--app-text-body);
  font-family: var(--ion-font-family);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.header-action--primary {
  justify-self: end;
  color: var(--app-primary);
  font-weight: 700;
}

.header-action:disabled {
  cursor: default;
  opacity: 0.5;
}

.header-action ion-spinner {
  width: 18px;
  height: 18px;
  color: var(--app-primary);
}

.edit-content {
  --background: var(--app-bg);
}

.edit-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: var(--app-max-width);
  margin: 0 auto;
  padding: 24px 16px calc(32px + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.avatar-hint {
  margin: 2px 0 18px;
  color: var(--app-text-muted);
  font-size: 12px;
  line-height: 1.4;
  text-align: center;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.field-label {
  color: var(--app-text-muted);
  font-size: 13px;
  font-weight: 500;
}

.field-input {
  width: 100%;
  height: 54px;
  padding: 0 14px;
  border: 0;
  border-radius: var(--app-radius-md);
  background: var(--app-field);
  color: var(--app-text-primary);
  font-family: var(--ion-font-family);
  font-size: 15px;
  box-sizing: border-box;
}

.field-input:focus {
  outline: 2px solid var(--app-primary);
  outline-offset: -2px;
}

.edit-error {
  margin: 4px 0 0;
  color: var(--app-danger, #e5484d);
  font-size: 13px;
  line-height: 1.4;
  text-align: center;
}
</style>
