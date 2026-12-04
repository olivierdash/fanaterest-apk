import { Camera } from '@capacitor/camera';
import { actionSheetController } from '@ionic/vue';
import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import ImageCropModal from '@/components/upload/ImageCropModal.vue';
import { createImage } from '@/services/api';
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
    URL.createObjectURL = vi.fn(() => 'blob:preview') as never;
    URL.revokeObjectURL = vi.fn() as never;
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

    const wrapper = monterPage();
    await wrapper.get('.photo-zone').trigger('click');
    await flushPromises();

    expect(mockedGetPhoto).toHaveBeenCalledWith(expect.objectContaining({ source: 'PHOTOS', allowEditing: false }));

    const modal = wrapper.findComponent(ImageCropModal);
    expect(modal.props('isOpen')).toBe(true);
    expect(modal.props('source')).toBe('data:image/png;base64,AAAA');
  });
});

describe('UploadPage — recadrage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
    URL.createObjectURL = vi.fn(() => 'blob:preview') as never;
    URL.revokeObjectURL = vi.fn() as never;
  });

  async function ouvrirEditeur() {
    preparerFeuille('selected', { source: 'PHOTOS' });
    mockedGetPhoto.mockResolvedValue({ dataUrl: 'data:image/png;base64,AAAA' } as never);

    const wrapper = monterPage();
    await wrapper.get('.photo-zone').trigger('click');
    await flushPromises();

    return wrapper;
  }

  test("applique le format choisi à l'aperçu", async () => {
    const wrapper = await ouvrirEditeur();
    const fichier = new File(['photo'], 'photo.jpg', { type: 'image/jpeg' });

    wrapper.findComponent(ImageCropModal).vm.$emit('confirm', { file: fichier, frame: 'portrait' });
    await flushPromises();

    const apercu = wrapper.get('.photo-zone');
    expect(apercu.attributes('style')).toContain('aspect-ratio: 4 / 5');
    expect(apercu.get('.frame-badge').text()).toBe('4:5');
    expect(wrapper.find('.recrop-btn').exists()).toBe(true);
  });

  test('publie avec le format recadré', async () => {
    vi.mocked(createImage).mockResolvedValue('image-1');
    const wrapper = await ouvrirEditeur();
    const fichier = new File(['photo'], 'photo.jpg', { type: 'image/jpeg' });

    wrapper.findComponent(ImageCropModal).vm.$emit('confirm', { file: fichier, frame: 'classic' });
    await flushPromises();

    await wrapper.get('#upload-title').setValue('Mon souvenir');
    await wrapper.get('#upload-form').trigger('submit.prevent');
    await flushPromises();

    expect(createImage).toHaveBeenCalledWith(
      expect.objectContaining({ titre: 'Mon souvenir', image: fichier, frame: 'classic' }),
    );
  });

  test('annuler un nouveau choix conserve la photo déjà recadrée', async () => {
    preparerFeuille('selected', { source: 'PHOTOS' });
    mockedGetPhoto.mockResolvedValueOnce({ dataUrl: 'data:image/png;base64,PREMIERE' } as never);

    const wrapper = monterPage();
    await wrapper.get('.photo-zone').trigger('click');
    await flushPromises();

    const modal = wrapper.findComponent(ImageCropModal);
    modal.vm.$emit('confirm', { file: new File(['photo'], 'photo.jpg', { type: 'image/jpeg' }), frame: 'square' });
    await flushPromises();

    mockedGetPhoto.mockResolvedValueOnce({ dataUrl: 'data:image/png;base64,DEUXIEME' } as never);
    await wrapper.get('.photo-zone').trigger('click');
    await flushPromises();

    expect(modal.props('source')).toBe('data:image/png;base64,DEUXIEME');

    modal.vm.$emit('cancel');
    await flushPromises();

    expect(modal.props('source')).toBe('data:image/png;base64,PREMIERE');
  });
});
