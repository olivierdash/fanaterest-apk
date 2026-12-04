import { createRouter, createWebHistory } from '@ionic/vue-router';
import { onAuthStateChanged, type User } from 'firebase/auth';
import type { RouteRecordRaw } from 'vue-router';

import { auth } from '@/firebase';
import DetailPage from '@/views/DetailPage.vue';
import HomePage from '@/views/HomePage.vue';
import LoginPage from '@/views/LoginPage.vue';
import ProfilePage from '@/views/ProfilePage.vue';
import ProfileSetupPage from '@/views/ProfileSetupPage.vue';
import TabsPage from '@/views/TabsPage.vue';
import UploadPage from '@/views/UploadPage.vue';

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/tabs/home' },
  { path: '/login', name: 'Login', component: LoginPage },
  {
    path: '/profile-setup',
    name: 'ProfileSetup',
    component: ProfileSetupPage,
    meta: { requiresAuth: true },
  },
  {
    path: '/tabs/',
    component: TabsPage,
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/tabs/home' },
      { path: 'home', name: 'Home', component: HomePage },
      { path: 'search', name: 'Search', component: () => import('@/views/SearchPage.vue') },
      { path: 'upload', name: 'Upload', component: UploadPage },
      { path: 'profil', name: 'Profile', component: ProfilePage },
      {
        path: 'profil/created',
        name: 'ProfileCreated',
        component: () => import('@/views/ProfileCreatedPage.vue'),
      },
      {
        path: 'profil/favorites',
        name: 'ProfileFavorites',
        component: () => import('@/views/ProfileFavoritesPage.vue'),
      },
    ],
  },
  {
    path: '/detail/:id',
    name: 'Detail',
    component: DetailPage,
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

function getUser(): Promise<User | null> {
  return new Promise((resolve) => {
    const stop = onAuthStateChanged(auth, (user) => {
      stop();
      resolve(user);
    });
  });
}

router.beforeEach(async (to) => {
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);

  if (requiresAuth) {
    const user = await getUser();
    if (!user) return { name: 'Login' };
  }

  if (to.name === 'Login') {
    const user = await getUser();
    if (user) return { name: 'Home' };
  }
});

export default router;
