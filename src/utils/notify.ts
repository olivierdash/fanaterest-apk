import { toastController } from '@ionic/vue';

interface NotifyOptions {
  color?: string;
  duration?: number;
  position?: 'top' | 'middle' | 'bottom';
}

export async function notify(message: string, options: NotifyOptions = {}): Promise<void> {
  const toast = await toastController.create({
    message,
    duration: options.duration ?? 1500,
    position: options.position ?? 'bottom',
    color: options.color,
  });

  await toast.present();
}
