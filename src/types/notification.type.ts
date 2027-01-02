/**
 * Abonnement push d'un navigateur, rattaché à un compte back-office.
 */
export interface IPushSubscription {
  _id?: string;
  userId: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  userAgent?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Charge utile affichée par le service worker.
 */
export interface StaffPushPayload {
  title: string;
  body: string;
  url: string;
  tag: string;
}
