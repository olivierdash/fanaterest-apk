import { Camera } from '@capacitor/camera';
import { actionSheetController } from '@ionic/vue';
import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import UploadPage from '@/views/UploadPage.vue';

vi.mock('@ionic/vue', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();

  return {
    ...actual,
    actionSheetController: { create: vi.fn() },
    onIonViewWillEnter: vi.fn(),
  };
});

vi.mock('@capacitor/camera', () => ({
  Camera: { getPhoto: vi.fn() },
  CameraResultType: { DataUrl: 'dataUrl' },
  CameraSource: { Camera: 'CAMERA', Photos: 'PHOTOS', Prompt: 'PROMPT' },
}));

vi.mock('vue-router', () => ({
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), replace: vi.fn() }),
}));

vi.mock('@/services/api', () => ({
  createImage: vi.fn(),
  getCurrentUser: vi.fn(() => ({ uid: 'user-1' })),
}));

const mockedCreate = vi.mocked(actionSheetController.create);
const mockedGetPhoto = vi.mocked(Camera.getPhoto);

function monterPage() {
  return mount(UploadPage);
}

function preparerFeuille(role: string, data?: { source?: string }) {
  const feuille = {
    present: vi.fn().mockResolvedValue(undefined),
    onDidDismiss: vi.fn().mockResolvedValue({ role, data }),
  };

  mockedCreate.mockResolvedValue(feuille as never);
  return feuille;
}

describe('UploadPage — choix de la source', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  test("propose uniquement l'appareil photo et la galerie", async () => {
    preparerFeuille('backdrop');

    const wrapper = monterPage();
    await wrapper.get('.photo-zone').trigger('click');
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

  test("un appui à l'extérieur ferme le choix sans ouvrir l'appareil photo", async () => {
    preparerFeuille('backdrop');

    const wrapper = monterPage();
    await wrapper.get('.photo-zone').trigger('click');
    await flushPromises();

    expect(mockedGetPhoto).not.toHaveBeenCalled();
  });

  test('le choix de la galerie lance bien la sélection', async () => {
    preparerFeuille('selected', { source: 'PHOTOS' });
    mockedGetPhoto.mockResolvedValue({ dataUrl: 'data:image/png;base64,AAAA' } as never);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        blob: () => Promise.resolve(new Blob(['photo'], { type: 'image/png' })),
      }),
    );

    const wrapper = monterPage();
    await wrapper.get('.photo-zone').trigger('click');
    await flushPromises();

    expect(mockedGetPhoto).toHaveBeenCalledWith(expect.objectContaining({ source: 'PHOTOS' }));
  });
});
