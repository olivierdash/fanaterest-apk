import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { actionSheetController } from '@ionic/vue';
import { cameraOutline, imagesOutline } from 'ionicons/icons';
import { computed, onBeforeUnmount, ref, type ComputedRef, type Ref } from 'vue';

export interface AvatarPhotoState {
  preview: Ref<string | null>;
  file: Ref<File | null>;
  hasFile: ComputedRef<boolean>;
  cropOpen: Ref<boolean>;
  cropSource: Ref<string | null>;
  setPhoto: (url: string | null) => void;
  ouvrirChoixSource: () => Promise<void>;
  annulerRecadrage: () => void;
  surRecadrage: (payload: { file: File }) => void;
}

/**
 * Sélection et recadrage carré d'une photo de profil.
 * La photo recadrée est conservée dans `file` en attendant l'enregistrement.
 */
export function useAvatarPhoto(): AvatarPhotoState {
  const preview = ref<string | null>(null);
  const file = ref<File | null>(null);
  const cropOpen = ref(false);
  const cropSource = ref<string | null>(null);
  let sourceAvantRecadrage: string | null = null;

  const hasFile = computed(() => file.value !== null);

  function revoquerApercu() {
    if (preview.value?.startsWith('blob:')) {
      URL.revokeObjectURL(preview.value);
    }
  }

  function setPhoto(url: string | null) {
    revoquerApercu();
    preview.value = url;
    file.value = null;
  }

  async function ouvrirChoixSource() {
    const actionSheet = await actionSheetController.create({
      header: preview.value ? 'Changer la photo de profil' : 'Ajouter une photo de profil',
      backdropDismiss: true,
      buttons: [
        {
          text: 'Prendre une photo',
          icon: cameraOutline,
          data: { source: CameraSource.Camera },
        },
        {
          text: 'Choisir dans la galerie',
          icon: imagesOutline,
          data: { source: CameraSource.Photos },
        },
      ],
    });

    await actionSheet.present();

    const { data, role } = await actionSheet.onDidDismiss<{ source?: CameraSource }>();
    if (role === 'backdrop' || role === 'cancel' || !data?.source) return;

    await choisirPhoto(data.source);
  }

  async function choisirPhoto(source: CameraSource) {
    try {
      const photo = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source,
      });

      if (!photo?.dataUrl) return;

      sourceAvantRecadrage = cropSource.value;
      cropSource.value = photo.dataUrl;
      cropOpen.value = true;
    } catch (error) {
      console.error('Error picking profile photo:', error);
    }
  }

  function annulerRecadrage() {
    if (!cropOpen.value) return;

    cropOpen.value = false;
    cropSource.value = sourceAvantRecadrage;
    sourceAvantRecadrage = null;
  }

  function surRecadrage({ file: photoRecadree }: { file: File }) {
    revoquerApercu();
    file.value = photoRecadree;
    preview.value = URL.createObjectURL(photoRecadree);
    cropOpen.value = false;
    cropSource.value = null;
    sourceAvantRecadrage = null;
  }

  onBeforeUnmount(revoquerApercu);

  return {
    preview,
    file,
    hasFile,
    cropOpen,
    cropSource,
    setPhoto,
    ouvrirChoixSource,
    annulerRecadrage,
    surRecadrage,
  };
}
