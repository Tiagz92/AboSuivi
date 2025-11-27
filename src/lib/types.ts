export interface Subscription {
  id: string;
  name: string;
  price: number;
  renewalDate: string; // ISO string
  category: string;
  unsubscribeUrl?: string;
  cancellationNoticeMonths?: number;
}
