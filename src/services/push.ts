import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { arrayUnion, doc, setDoc } from 'firebase/firestore';

import { auth, db } from '@/firebase';
import { notify } from '@/utils/notify';

let dejaInitialise = false;

export async function initialiserNotifications(): Promise<void> {
  if (!Capacitor.isNativePlatform() || dejaInitialise) return;

  const user = auth.currentUser;
  if (!user) return;

  let permission = await PushNotifications.checkPermissions();
  if (permission.receive === 'prompt') {
    permission = await PushNotifications.requestPermissions();
  }
  if (permission.receive !== 'granted') return;

  dejaInitialise = true;

  await PushNotifications.addListener('registration', async (token) => {
    await setDoc(doc(db, 'users', user.uid), { fcmTokens: arrayUnion(token.value) }, { merge: true });
  });

  await PushNotifications.addListener('registrationError', (erreur) => {
    console.error('Erreur FCM:', erreur);
  });

  await PushNotifications.addListener('pushNotificationReceived', (notification) => {
    notify(notification.title ?? 'Nouvelle notification');
  });

  await PushNotifications.register();
}
