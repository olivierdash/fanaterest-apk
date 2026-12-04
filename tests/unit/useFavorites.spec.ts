import type { User } from 'firebase/auth';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { useFavorites } from '@/composables/useFavorites';
import { getCurrentUser, getUserFavoriteIds, toggleFavorite } from '@/services/api';
import { notify } from '@/utils/notify';

vi.mock('@/services/api', () => ({
  getCurrentUser: vi.fn(),
  getUserFavoriteIds: vi.fn(),
  toggleFavorite: vi.fn(),
}));

vi.mock('@/utils/notify', () => ({
  notify: vi.fn(),
}));

const mockedGetCurrentUser = vi.mocked(getCurrentUser);
const mockedGetUserFavoriteIds = vi.mocked(getUserFavoriteIds);
const mockedToggleFavorite = vi.mocked(toggleFavorite);
const mockedNotify = vi.mocked(notify);

const USER = { uid: 'user-1' } as unknown as User;

describe('useFavorites', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    mockedGetCurrentUser.mockReturnValue(USER);
    mockedGetUserFavoriteIds.mockResolvedValue([]);
    mockedToggleFavorite.mockResolvedValue(true);
  });

  test('charge les favoris sans doublons', async () => {
    mockedGetUserFavoriteIds.mockResolvedValue(['image-1', 'image-1', 'image-2']);

    const { favoriteIds, charger } = useFavorites({ auto: false });

    await expect(charger()).resolves.toEqual(['image-1', 'image-2']);
    expect(favoriteIds.value).toEqual(['image-1', 'image-2']);
  });

  test('ajoute puis retire un favori', async () => {
    const { favoriteIds, basculer } = useFavorites({ auto: false });

    mockedToggleFavorite.mockResolvedValueOnce(true);
    await expect(basculer('image-1')).resolves.toBe(true);
    expect(favoriteIds.value).toEqual(['image-1']);
    expect(mockedToggleFavorite).toHaveBeenLastCalledWith('user-1', 'image-1');

    mockedToggleFavorite.mockResolvedValueOnce(false);
    await expect(basculer('image-1')).resolves.toBe(false);
    expect(favoriteIds.value).toEqual([]);
  });

  test('ne duplique pas un favori déjà présent localement', async () => {
    mockedGetUserFavoriteIds.mockResolvedValue(['image-1']);

    const { favoriteIds, charger, basculer } = useFavorites({ auto: false });
    await charger();

    mockedToggleFavorite.mockResolvedValueOnce(true);
    await basculer('image-1');

    expect(favoriteIds.value).toEqual(['image-1']);
  });

  test('signale une erreur sans modifier les favoris', async () => {
    mockedToggleFavorite.mockRejectedValueOnce(new Error('permission-denied'));

    const { favoriteIds, basculer } = useFavorites({ auto: false });

    await expect(basculer('image-1')).resolves.toBeNull();
    expect(favoriteIds.value).toEqual([]);
    expect(mockedNotify).toHaveBeenCalledWith('Impossible de mettre à jour les favoris', {
      color: 'danger',
    });
  });
});
