<template>
  <ion-page>
    <ion-header class="search-header">
      <ion-toolbar>
        <div class="search-header-inner">
          <div class="search-field">
            <ion-icon :icon="searchOutline" class="search-icon" aria-hidden="true" />

            <input
              ref="inputRef"
              v-model="terme"
              type="search"
              inputmode="search"
              placeholder="Rechercher une photo..."
              aria-label="Rechercher une photo"
              @focus="onFocus"
              @blur="onBlur"
              @keydown.escape="annuler"
            />

            <button
              v-if="terme"
              type="button"
              class="clear-btn"
              aria-label="Effacer la recherche"
              @click="effacerChamp"
            >
              <ion-icon :icon="closeCircle" />
            </button>
          </div>

          <button
            type="button"
            class="cancel-btn"
            :class="{ 'is-visible': annulerVisible }"
            :tabindex="annulerVisible ? 0 : -1"
            :aria-hidden="!annulerVisible"
            @click="annuler"
          >
            Annuler
          </button>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="search-content">
      <ion-refresher slot="fixed" @ionRefresh="actualiser">
        <ion-refresher-content />
      </ion-refresher>

      <div class="search-page">
        <section v-if="etat === 'depart'" class="start-state">
          <ion-icon :icon="searchOutline" class="start-icon" aria-hidden="true" />
          <h1 class="start-title">Que cherchez-vous ?</h1>
          <p class="start-subtitle">Recherchez une photo par titre, description ou auteur.</p>

          <div class="suggestions">
            <button
              v-for="suggestion in suggestions"
              :key="suggestion"
              type="button"
              class="suggestion"
              @click="choisirSuggestion(suggestion)"
            >
              {{ suggestion }}
            </button>
          </div>
        </section>

        <section v-else-if="etat === 'chargement'" class="feedback-state">
          <ion-spinner />
          <p class="feedback-subtitle">Chargement des photos...</p>
        </section>

        <section v-else-if="etat === 'resultats'" class="results-state">
          <ImageGrid
            :images="resultats"
            :favorite-ids="favoriteIds"
            @select="ouvrirFiche"
            @toggle-favorite="basculer"
          />
        </section>

        <section v-else class="feedback-state empty-results">
          <ion-icon :icon="sadOutline" class="empty-icon" aria-hidden="true" />
          <h2 class="empty-title">Aucun résultat</h2>
          <p class="empty-subtitle">Aucune photo ne correspond à « {{ terme }} ».</p>
          <button type="button" class="reset-btn" @click="annuler">Effacer la recherche</button>
        </section>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonContent,
  IonHeader,
  IonIcon,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonToolbar,
  onIonViewWillEnter,
} from '@ionic/vue';
import { closeCircle, sadOutline, searchOutline } from 'ionicons/icons';
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import ImageGrid from '@/components/ImageGrid.vue';
import { useFavorites } from '@/composables/useFavorites';
import { useImages } from '@/composables/useImages';
import { useRefresher } from '@/composables/useRefresher';
import { getImages } from '@/services/api';
import type { Image } from '@/types/images';

const router = useRouter();

const terme = ref('');
const resultats = ref<Image[]>([]);
const rechercheActive = ref(false);
const inputRef = ref<HTMLInputElement | null>(null);

const {
  images: toutesImages,
  chargement,
  charger,
} = useImages(getImages, {
  auto: false,
  initialLoading: true,
});
const { favoriteIds, charger: chargerFavoris, basculer } = useFavorites({ auto: false });

const annulerVisible = computed(() => rechercheActive.value || terme.value.trim().length > 0);

const etat = computed(() => {
  if (!terme.value.trim()) return 'depart';
  if (chargement.value && toutesImages.value.length === 0) return 'chargement';
  return resultats.value.length > 0 ? 'resultats' : 'aucun';
});

const MOTS_VIDES = new Set([
  'le',
  'la',
  'les',
  'un',
  'une',
  'des',
  'de',
  'du',
  'et',
  'ou',
  'a',
  'au',
  'aux',
  'en',
  'dans',
  'sur',
  'sous',
  'pour',
  'par',
  'avec',
  'sans',
  'mon',
  'ma',
  'mes',
  'ton',
  'ta',
  'tes',
  'son',
  'sa',
  'ses',
  'notre',
  'nos',
  'votre',
  'vos',
  'leur',
  'leurs',
  'ce',
  'cette',
  'ces',
  'qui',
  'que',
  'quoi',
  'dont',
  'est',
  'sont',
  'ai',
  'as',
  'ont',
  'etre',
  'avoir',
  'plus',
  'moins',
  'tres',
  'tout',
  'tous',
  'toutes',
  'comme',
  'mais',
  'si',
  'ne',
  'pas',
  'oui',
  'non',
  'je',
  'tu',
  'il',
  'elle',
  'on',
  'nous',
  'vous',
  'ils',
  'elles',
  'se',
  'photo',
  'photos',
  'image',
  'images',
  'journal',
  'gmail',
  'yahoo',
  'hotmail',
  'outlook',
  'com',
  'fr',
  'net',
  'org',
]);

const SUGGESTIONS_DE_SECOURS = ['Famille', 'Voyage', 'Nature', 'Portrait'];

function normaliser(texte: string | undefined): string {
  return (texte ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function capitaliser(mot: string): string {
  return mot.charAt(0).toUpperCase() + mot.slice(1);
}

const suggestions = computed(() => {
  const compteur = new Map<string, number>();

  for (const image of toutesImages.value) {
    const texte = `${image.titre ?? ''} ${image.auteur ?? ''}`;

    for (const mot of normaliser(texte).split(/[^a-z0-9]+/)) {
      if (mot.length < 3 || MOTS_VIDES.has(mot) || /^\d+$/.test(mot)) continue;
      compteur.set(mot, (compteur.get(mot) ?? 0) + 1);
    }
  }

  const populaires = [...compteur.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .map(([mot]) => capitaliser(mot));

  for (const secours of SUGGESTIONS_DE_SECOURS) {
    if (populaires.length >= 4) break;

    const dejaPresent = populaires.some((suggestion) => normaliser(suggestion) === normaliser(secours));

    if (!dejaPresent) populaires.push(secours);
  }

  return populaires;
});

function filtrer() {
  const recherche = normaliser(terme.value.trim());

  if (!recherche) {
    resultats.value = [];
    return;
  }

  resultats.value = toutesImages.value.filter((image) => {
    return (
      normaliser(image.titre).includes(recherche) ||
      normaliser(image.description).includes(recherche) ||
      normaliser(image.auteur).includes(recherche)
    );
  });
}

async function chargerTout() {
  await Promise.all([charger(), chargerFavoris()]);
  filtrer();
}

const actualiser = useRefresher(chargerTout);

function onFocus() {
  rechercheActive.value = true;
}

function onBlur() {
  rechercheActive.value = false;
}

function choisirSuggestion(suggestion: string) {
  terme.value = suggestion;
  rechercheActive.value = false;
  inputRef.value?.blur();
}

function effacerChamp() {
  terme.value = '';
  resultats.value = [];
  inputRef.value?.focus();
}

function annuler() {
  terme.value = '';
  resultats.value = [];
  rechercheActive.value = false;
  inputRef.value?.blur();
}

function ouvrirFiche(id: string) {
  router.push({ name: 'Detail', params: { id } });
}

watch(terme, filtrer);

onIonViewWillEnter(chargerTout);
</script>

<style scoped>
.search-content {
  --background: var(--app-bg);
}

.search-header {
  box-shadow: none;
}

.search-header ion-toolbar {
  --background: var(--app-bg);
  --border-width: 0;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 8px;
  --padding-bottom: 8px;
  --min-height: 0;
}

.search-header-inner {
  display: flex;
  align-items: center;
  width: 100%;
  max-width: var(--app-max-width);
  margin: 0 auto;
  padding: 0 16px;
  box-sizing: border-box;
}

.search-field {
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
  height: 52px;
  padding: 0 14px;
  border: 1.5px solid transparent;
  border-radius: var(--app-radius-pill);
  background: var(--app-field);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.search-field:focus-within {
  border-color: var(--app-primary);
  background: var(--app-surface);
  box-shadow: 0 0 0 3px rgba(91, 76, 219, 0.12);
}

.search-icon {
  flex-shrink: 0;
  margin-right: 10px;
  color: var(--app-text-muted);
  font-size: 20px;
}

.search-field input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--app-text-primary);
  font-family: var(--ion-font-family);
  font-size: 15px;
  font-weight: 400;
}

.search-field input::placeholder {
  color: var(--app-text-muted);
}

.search-field input::-webkit-search-cancel-button,
.search-field input::-webkit-search-decoration {
  display: none;
  -webkit-appearance: none;
  appearance: none;
}

.clear-btn {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 22px;
  height: 22px;
  margin-left: 6px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--app-text-muted);
  cursor: pointer;
}

.clear-btn ion-icon {
  font-size: 20px;
}

.cancel-btn {
  flex-shrink: 0;
  max-width: 0;
  margin-left: 0;
  padding: 8px 0;
  overflow: hidden;
  border: 0;
  background: transparent;
  color: var(--app-primary);
  font-family: var(--ion-font-family);
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transform: translateX(8px);
  transition:
    max-width 0.22s ease,
    margin-left 0.22s ease,
    opacity 0.18s ease,
    transform 0.22s ease;
}

.cancel-btn.is-visible {
  max-width: 76px;
  margin-left: 10px;
  opacity: 1;
  pointer-events: auto;
  transform: translateX(0);
}

.search-page {
  width: 100%;
  max-width: var(--app-max-width);
  margin: 0 auto;
}

.start-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 64px 16px 24px;
  text-align: center;
}

.start-icon {
  margin-bottom: 20px;
  color: var(--app-text-muted);
  font-size: 96px;
  opacity: 0.35;
}

.start-title {
  margin: 0;
  color: var(--app-text-primary);
  font-size: 22px;
  font-weight: 600;
  line-height: 1.3;
}

.start-subtitle {
  max-width: 280px;
  margin: 8px 0 0;
  color: var(--app-text-muted);
  font-size: 14px;
  font-weight: 400;
  line-height: 1.5;
}

.suggestions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  width: 100%;
  max-width: 320px;
  margin: 28px auto 0;
}

.suggestion {
  min-height: 48px;
  padding: 10px 12px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  color: var(--app-text-body);
  font-family: var(--ion-font-family);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition:
    background 0.18s ease,
    border-color 0.18s ease,
    color 0.18s ease;
}

.suggestion:hover,
.suggestion:active {
  border-color: var(--app-primary);
  background: var(--search-suggestion-hover, #e4dfff);
  color: var(--app-primary);
}

.feedback-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 72px 16px 24px;
  text-align: center;
}

.feedback-subtitle {
  margin: 12px 0 0;
  color: var(--app-text-muted);
  font-size: 14px;
  line-height: 1.5;
}

.empty-icon {
  margin-bottom: 16px;
  color: var(--app-text-muted);
  font-size: 64px;
  opacity: 0.4;
}

.empty-title {
  margin: 0;
  color: var(--app-text-primary);
  font-size: 17px;
  font-weight: 700;
  line-height: 1.3;
}

.empty-subtitle {
  max-width: 280px;
  margin: 8px 0 0;
  color: var(--app-text-muted);
  font-size: 14px;
  font-weight: 400;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.reset-btn {
  margin-top: 20px;
  padding: 10px 16px;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: transparent;
  color: var(--app-primary);
  font-family: var(--ion-font-family);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.18s ease;
}

.reset-btn:hover,
.reset-btn:active {
  background: var(--search-suggestion-hover, #e4dfff);
}

.results-state {
  padding-bottom: 8px;
}

@media (prefers-color-scheme: dark) {
  .search-page,
  .search-header {
    --search-suggestion-hover: rgba(139, 124, 255, 0.18);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cancel-btn,
  .suggestion,
  .reset-btn,
  .search-field {
    transition: none;
  }
}
</style>
