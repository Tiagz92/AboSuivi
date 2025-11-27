"use client";

import { useMemo, useState } from 'react';
import { addMonths, format, startOfMonth } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Subscription } from '@/lib/types';
import useLocalStorage from '@/hooks/use-local-storage';
import { AppHeader } from '@/components/app-header';
import { MonthlyTotal } from '@/components/monthly-total';
import { SubscriptionList } from '@/components/subscription-list';
import { SubscriptionForm } from '@/components/subscription-form';
import { SubscriptionsChart } from '@/components/subscriptions-chart';
import { CategoryChart } from '@/components/category-chart';

type FormData = Omit<Subscription, 'id' | 'renewalDate' | 'cancellationDeadline'> & {
    renewalDate: Date;
    cancellationDeadline?: Date;
};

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

  const handleFormSubmit = (data: FormData) => {
    const subscriptionData = {
      ...data,
      renewalDate: data.renewalDate.toISOString(),
      cancellationDeadline: data.cancellationDeadline?.toISOString(),
    };

    if (editingSubscription) {
      setSubscriptions(prev => prev.map(s => 
        s.id === editingSubscription.id 
          ? { ...subscriptionData, id: editingSubscription.id } 
          : s
      ));
    } else {
      setSubscriptions(prev => [
        ...prev, 
        { ...subscriptionData, id: crypto.randomUUID() }
      ]);
    }
    setIsFormOpen(false);
    setEditingSubscription(null);
  };

  const monthlyTotal = useMemo(() => {
    return subscriptions.reduce((acc, sub) => acc + Number(sub.price || 0), 0);
  }, [subscriptions]);

  const monthlyChartData = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => {
      return addMonths(startOfMonth(new Date()), i);
    });

    return months.map(month => {
      const monthLabel = format(month, 'MMM', { locale: fr });
      const monthKey = format(month, 'yyyy-MM');

      const total = subscriptions.reduce((acc, sub) => {
        if (sub.renewalDate) {
            const renewalDate = new Date(sub.renewalDate);
            if (format(renewalDate, 'yyyy-MM') === monthKey) {
            return acc + sub.price;
            }
        }
        return acc;
      }, 0);

      return { name: monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1), total };
    });
  }, [subscriptions]);

  const categoryChartData = useMemo(() => {
    const categoryTotals: { [key: string]: number } = {};
    subscriptions.forEach(sub => {
      const category = sub.category || "Autre";
      if (!categoryTotals[category]) {
        categoryTotals[category] = 0;
      }
      categoryTotals[category] += sub.price;
    });

    return Object.entries(categoryTotals).map(([category, total]) => ({
      name: category,
      total,
    }));
  }, [subscriptions]);


  return (
    <div className="container mx-auto p-4 md:p-8 max-w-4xl">
      <AppHeader onAddSubscription={handleAdd} />
      <div className="grid gap-8 mt-8">
        <MonthlyTotal total={monthlyTotal} />
        {subscriptions.length > 0 && (
          <div className="grid md:grid-cols-2 gap-8">
            <SubscriptionsChart data={monthlyChartData} />
            <CategoryChart data={categoryChartData} />
          </div>
        )}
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
