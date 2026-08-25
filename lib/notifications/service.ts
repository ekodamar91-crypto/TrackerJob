import { NotificationItem, AppSettings } from '@/types';
import { createNotification, getSettings } from '@/lib/storage';

export class NotificationService {
  /**
   * Dispatches a notification via In-App storage and optional WhatsApp integration if configured.
   */
  static async sendNotification(payload: {
    application_id?: string | null;
    title: string;
    message: string;
    type: NotificationItem['type'];
    due_date?: string | null;
  }): Promise<NotificationItem> {
    const settings: AppSettings = await getSettings();

    // 1. Deliver In-App Notification
    const notif = await createNotification({
      application_id: payload.application_id || null,
      title: payload.title,
      message: payload.message,
      type: payload.type,
      due_date: payload.due_date || null
    });

    // 2. Deliver WhatsApp Notification if enabled and webhook endpoint provided
    if (settings.whatsapp_enabled && settings.whatsapp_webhook_url) {
      this.sendWhatsAppNotification(settings, payload.title, payload.message).catch(
        (err) => console.error('WhatsApp Notification Dispatch Error:', err)
      );
    }

    return notif;
  }

  private static async sendWhatsAppNotification(
    settings: AppSettings,
    title: string,
    message: string
  ): Promise<void> {
    if (!settings.whatsapp_webhook_url) return;

    try {
      await fetch(settings.whatsapp_webhook_url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.whatsapp_api_key}`
        },
        body: JSON.stringify({
          to: settings.whatsapp_phone,
          body: `*${title}*\n${message}\n\n_Sent via TrackerJob Personal App_`
        })
      });
    } catch (e) {
      console.warn('WhatsApp webhook call failed:', e);
    }
  }
}
