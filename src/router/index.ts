import { createRouter, createWebHistory } from '@ionic/vue-router';
import { onAuthStateChanged, type User } from 'firebase/auth';
import type { RouteRecordRaw } from 'vue-router';

import { auth } from '@/firebase';
import HomePage from '@/views/HomePage.vue';
import LoginPage from '@/views/LoginPage.vue';
import DetailPage from '@/views/DetailPage.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/home',
    name: 'Home',
    component: HomePage,
    meta: { requiresAuth: true },
  },
  {
    path: '/',
    name: 'Login',
    component: LoginPage,
  },
  {
    path: '/upload',
    name: 'Upload',
    component: () => import('@/views/UploadPage.vue'),
    meta: {requiresAuth : true},
  },
  {
    path: '/detail/:id',
    name: 'Detail',
    component: DetailPage,
    meta: {requiresAuth : true},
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
  if (to.meta.requiresAuth) {
    const user = await getUser();
    if (!user) {
      return { name: 'Login' };
    }
  }
});

export default router;
