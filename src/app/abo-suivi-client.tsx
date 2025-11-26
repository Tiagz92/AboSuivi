"use client";

import { useState } from 'react';
import type { Subscription } from '@/lib/types';
import useLocalStorage from '@/hooks/use-local-storage';
import { AppHeader } from '@/components/app-header';
import { MonthlyTotal } from '@/components/monthly-total';
import { SubscriptionList } from '@/components/subscription-list';
import { SubscriptionForm } from '@/components/subscription-form';

export default function AboSuiviClient() {
  const [subscriptions, setSubscriptions] = useLocalStorage<Subscription[]>('abo-suivi-subscriptions', []);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);

  const handleAdd = () => {
    setEditingSubscription(null);
    setIsFormOpen(true);
  };

  const handleEdit = (sub: Subscription) => {
    setEditingSubscription(sub);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    setSubscriptions(prev => prev.filter(s => s.id !== id));
  };

  const handleFormSubmit = (data: Omit<Subscription, 'id' | 'renewalDate'> & { renewalDate: Date }) => {
    if (editingSubscription) {
      setSubscriptions(prev => prev.map(s => 
        s.id === editingSubscription.id 
          ? { ...s, ...data, renewalDate: data.renewalDate.toISOString() } 
          : s
      ));
    } else {
      setSubscriptions(prev => [
        ...prev, 
        { ...data, id: crypto.randomUUID(), renewalDate: data.renewalDate.toISOString() }
      ]);
    }
    setIsFormOpen(false);
    setEditingSubscription(null);
  };

  const monthlyTotal = subscriptions.reduce((acc, sub) => acc + Number(sub.price || 0), 0);

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-4xl">
      <AppHeader onAddSubscription={handleAdd} />
      <div className="grid gap-8 mt-8">
        <MonthlyTotal total={monthlyTotal} />
        <SubscriptionList 
          subscriptions={subscriptions}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
      <SubscriptionForm
        key={editingSubscription?.id ?? 'new'}
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        subscription={editingSubscription}
      />
    </div>
  );
}
