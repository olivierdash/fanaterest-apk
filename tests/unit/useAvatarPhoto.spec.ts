import { Camera } from '@capacitor/camera';
import { actionSheetController } from '@ionic/vue';
import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { defineComponent } from 'vue';

import { useAvatarPhoto } from '@/composables/useAvatarPhoto';

vi.mock('@ionic/vue', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();

  return {
    ...actual,
    actionSheetController: { create: vi.fn() },
  };
});

vi.mock('@capacitor/camera', () => ({
  Camera: { getPhoto: vi.fn() },
  CameraResultType: { DataUrl: 'dataUrl' },
  CameraSource: { Camera: 'CAMERA', Photos: 'PHOTOS', Prompt: 'PROMPT' },
}));

const TestComponent = defineComponent({
  setup() {
    return useAvatarPhoto();
  },
  template: '<div />',
});

const mockedCreate = vi.mocked(actionSheetController.create);
const mockedGetPhoto = vi.mocked(Camera.getPhoto);

function preparerFeuille(role: string, data?: { source?: string }) {
  const feuille = {
    present: vi.fn().mockResolvedValue(undefined),
    onDidDismiss: vi.fn().mockResolvedValue({ role, data }),
  };

  mockedCreate.mockResolvedValue(feuille as never);
  return feuille;
}

function monterComposant() {
  return mount(TestComponent);
}

describe('useAvatarPhoto', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    URL.createObjectURL = vi.fn(() => 'blob:avatar') as never;
    URL.revokeObjectURL = vi.fn() as never;
  });

  test("propose uniquement l'appareil photo et la galerie", async () => {
    preparerFeuille('backdrop');

    const wrapper = monterComposant();
    await (wrapper.vm as unknown as { ouvrirChoixSource: () => Promise<void> }).ouvrirChoixSource();
    await flushPromises();

    expect(mockedCreate).toHaveBeenCalledTimes(1);

    const options = mockedCreate.mock.calls[0][0] as {
      backdropDismiss?: boolean;
      buttons?: { text?: string; role?: string }[];
    };

    expect(options.backdropDismiss).toBe(true);
    expect(options.buttons?.map((bouton) => bouton.text)).toEqual(['Prendre une photo', 'Choisir dans la galerie']);
    expect(options.buttons?.some((bouton) => bouton.role === 'cancel')).toBe(false);
  });

  test('la galerie ouvre le recadrage avec la photo choisie', async () => {
    preparerFeuille('selected', { source: 'PHOTOS' });
    mockedGetPhoto.mockResolvedValue({ dataUrl: 'data:image/png;base64,AAAA' } as never);

    const wrapper = monterComposant();
    await (wrapper.vm as unknown as { ouvrirChoixSource: () => Promise<void> }).ouvrirChoixSource();
    await flushPromises();

    expect(mockedGetPhoto).toHaveBeenCalledWith(expect.objectContaining({ source: 'PHOTOS', allowEditing: false }));

    const state = wrapper.vm as unknown as { cropOpen: boolean; cropSource: string | null };
    expect(state.cropOpen).toBe(true);
    expect(state.cropSource).toBe('data:image/png;base64,AAAA');
  });

  test('la photo recadrée devient le nouvel aperçu', async () => {
    preparerFeuille('selected', { source: 'PHOTOS' });
    mockedGetPhoto.mockResolvedValue({ dataUrl: 'data:image/png;base64,AAAA' } as never);

    const wrapper = monterComposant();
    await (wrapper.vm as unknown as { ouvrirChoixSource: () => Promise<void> }).ouvrirChoixSource();
    await flushPromises();

    const fichier = new File(['avatar'], 'avatar.jpg', { type: 'image/jpeg' });
    (
      wrapper.vm as unknown as { surRecadrage: (payload: { file: File }) => void }
    ).surRecadrage({ file: fichier });
    await flushPromises();

    const state = wrapper.vm as unknown as {
      preview: string | null;
      file: File | null;
      cropOpen: boolean;
      hasFile: boolean;
    };
    expect(state.preview).toBe('blob:avatar');
    expect(state.file).toBe(fichier);
    expect(state.hasFile).toBe(true);
    expect(state.cropOpen).toBe(false);
  });

  test("annuler le recadrage conserve l'aperçu existant", async () => {
    preparerFeuille('selected', { source: 'PHOTOS' });
    mockedGetPhoto.mockResolvedValue({ dataUrl: 'data:image/png;base64,AAAA' } as never);

    const wrapper = monterComposant();
    const vm = wrapper.vm as unknown as {
      setPhoto: (url: string | null) => void;
      ouvrirChoixSource: () => Promise<void>;
      annulerRecadrage: () => void;
      preview: string | null;
      cropOpen: boolean;
    };

    vm.setPhoto('https://example.com/avatar.jpg');
    await vm.ouvrirChoixSource();
    await flushPromises();
    expect(vm.cropOpen).toBe(true);

    vm.annulerRecadrage();
    await flushPromises();

    expect(vm.cropOpen).toBe(false);
    expect(vm.preview).toBe('https://example.com/avatar.jpg');
  });
});
