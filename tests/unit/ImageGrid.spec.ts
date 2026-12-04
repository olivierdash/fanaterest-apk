import { mount } from '@vue/test-utils';
import { describe, expect, test } from 'vitest';

import ImageGrid from '@/components/ImageGrid.vue';
import type { Image } from '@/types/images';

const IMAGE: Image = {
  id: 'image-1',
  imageUrl: 'https://example.com/image.jpg',
  titre: 'Souvenir',
  userId: 'user-1',
  auteur: 'auteur@example.com',
  date: Date.now(),
};

function monter(favoriteIds: string[] = []) {
  return mount(ImageGrid, {
    props: { images: [IMAGE], favoriteIds },
    global: { stubs: { IonIcon: true } },
  });
}

describe('ImageGrid — favoris', () => {
  test('affiche le cœur actif pour un favori', () => {
    const bouton = monter(['image-1']).get('button.favorite-btn');

    expect(bouton.attributes('aria-pressed')).toBe('true');
    expect(bouton.attributes('aria-label')).toBe('Retirer des favoris');
  });

  test('affiche le cœur inactif par défaut', () => {
    const bouton = monter().get('button.favorite-btn');

    expect(bouton.attributes('aria-pressed')).toBe('false');
    expect(bouton.attributes('aria-label')).toBe('Ajouter aux favoris');
  });

  test('émet toggle-favorite sans ouvrir la fiche', async () => {
    const wrapper = monter();

    await wrapper.get('button.favorite-btn').trigger('click');

    expect(wrapper.emitted('toggle-favorite')?.[0]).toEqual(['image-1']);
    expect(wrapper.emitted('select')).toBeUndefined();
  });
});
