import { expect, test } from '@playwright/test';

test('redirige la racine vers la connexion', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator('ion-title')).toHaveText('Connexion');
});

test('protège les pages authentifiées', async ({ page }) => {
  await page.goto('/tabs/upload');

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator('ion-title')).toHaveText('Connexion');
});

test('protège la configuration du profil', async ({ page }) => {
  await page.goto('/profile-setup');

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator('ion-title')).toHaveText('Connexion');
});

test('affiche le formulaire de connexion', async ({ page }) => {
  await page.goto('/login');

  await expect(page.locator('ion-input')).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Nouveau compte' })).toBeVisible();
});
