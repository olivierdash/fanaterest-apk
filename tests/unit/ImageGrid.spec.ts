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

function monterAvec(images: Image[]) {
  return mount(ImageGrid, {
    props: { images, favoriteIds: [] },
    global: { stubs: { IonIcon: true } },
  });
}

function image(id: string, frame?: Image['frame']): Image {
  return { ...IMAGE, id, frame };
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

describe('ImageGrid — formats et colonnes', () => {
  test('applique le ratio du cadre de chaque image', () => {
    const wrapper = monterAvec([
      image('carre', 'square'),
      image('portrait', 'portrait'),
      image('classique', 'classic'),
    ]);
    const styles = wrapper.findAll('.image-card').map((carte) => carte.attributes('style'));

    expect(styles).toContain('aspect-ratio: 1 / 1;');
    expect(styles).toContain('aspect-ratio: 4 / 5;');
    expect(styles).toContain('aspect-ratio: 3 / 4;');
  });

  test('garde le format carré pour une ancienne image sans cadre', () => {
    const carte = monterAvec([image('ancienne')]).get('.image-card');

    expect(carte.attributes('style')).toContain('aspect-ratio: 1 / 1');
  });

  test('répartit les images dans deux colonnes sans en perdre', () => {
    const images = [
      image('a', 'square'),
      image('b', 'portrait'),
      image('c', 'classic'),
      image('d', 'square'),
      image('e', 'portrait'),
    ];
    const wrapper = monterAvec(images);
    const colonnes = wrapper.findAll('.images-column');

    expect(colonnes).toHaveLength(2);
    expect(colonnes[0].findAll('.image-card').length + colonnes[1].findAll('.image-card').length).toBe(5);
    expect(wrapper.findAll('.image-card')).toHaveLength(5);
  });

  test('équilibre la hauteur des colonnes avec des formats mixtes', () => {
    const wrapper = monterAvec([
      image('a', 'classic'),
      image('b', 'classic'),
      image('c', 'square'),
      image('d', 'square'),
    ]);
    const colonnes = wrapper.findAll('.images-column');

    expect(colonnes[0].findAll('.image-card')).toHaveLength(2);
    expect(colonnes[1].findAll('.image-card')).toHaveLength(2);
  });
});
