"use client";

import { useMemo, useState } from 'react';
import { addMonths, format, startOfMonth, isBefore, endOfMonth } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Subscription } from '@/lib/types';
import useLocalStorage from '@/hooks/use-local-storage';
import { AppHeader } from '@/components/app-header';
import { MonthlyTotal } from '@/components/monthly-total';
import { SubscriptionList } from '@/components/subscription-list';
import { SubscriptionForm } from '@/components/subscription-form';
import { SubscriptionsChart } from '@/components/subscriptions-chart';
import { CategoryChart } from '@/components/category-chart';
import { useToast } from '@/hooks/use-toast';
import { UnsubscribeInstructions } from '@/components/unsubscribe-instructions';

type FormData = Omit<Subscription, 'id'>;

export default function AboSuiviClient() {
  const [subscriptions, setSubscriptions] = useLocalStorage<Subscription[]>('abo-suivi-subscriptions', []);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);
  const [instructionsSubscription, setInstructionsSubscription] = useState<Subscription | null>(null);
  const { toast } = useToast();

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

  const handleShowInstructions = (sub: Subscription) => {
    setInstructionsSubscription(sub);
  };

  const handleFormSubmit = (data: FormData) => {
    if (editingSubscription) {
      setSubscriptions(prev => prev.map(s => 
        s.id === editingSubscription.id 
          ? { ...data, id: editingSubscription.id } 
          : s
      ));
    } else {
      setSubscriptions(prev => [
        ...prev, 
        { ...data, id: crypto.randomUUID() }
      ]);
    }
    setIsFormOpen(false);
    setEditingSubscription(null);
  };

  const handleExport = () => {
    if (subscriptions.length === 0) {
        toast({
            title: "Rien à exporter",
            description: "Ajoutez d'abord des abonnements.",
            variant: "destructive"
        });
        return;
    }
    const dataStr = JSON.stringify(subscriptions, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'subscriptions.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    toast({
        title: "Exportation réussie",
        description: "Vos abonnements ont été sauvegardés dans subscriptions.json."
    });
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (event.target.files && event.target.files[0]) {
        fileReader.readAsText(event.target.files[0], "UTF-8");
        fileReader.onload = e => {
            try {
                const importedSubs = JSON.parse(e.target?.result as string) as Subscription[];
                // Basic validation
                if (Array.isArray(importedSubs) && importedSubs.every(s => s.id && s.name && s.price)) {
                    setSubscriptions(importedSubs);
                    toast({
                        title: "Importation réussie",
                        description: `${importedSubs.length} abonnements ont été chargés.`,
                    });
                } else {
                    throw new Error("Invalid file format");
                }
            } catch (error) {
                toast({
                    title: "Erreur d'importation",
                    description: "Le fichier est invalide ou corrompu. Veuillez vérifier son format.",
                    variant: "destructive"
                });
            } finally {
                // Reset file input to allow re-importing the same file
                event.target.value = '';
            }
        };
    }
  };

  const monthlyTotal = useMemo(() => {
    return subscriptions.reduce((acc, sub) => acc + Number(sub.price || 0), 0);
  }, [subscriptions]);

  const monthlyChartData = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => {
      const date = addMonths(new Date(), i);
      return {
        date,
        label: format(date, 'MMM', { locale: fr }),
      };
    });
  
    const monthlyTotals = months.map(month => {
      const monthStart = startOfMonth(month.date);
      const total = subscriptions.reduce((acc, sub) => {
        const renewalDate = new Date(sub.renewalDate);
        // Si l'abonnement a déjà commencé avant la fin de ce mois, on l'ajoute
        if (isBefore(renewalDate, endOfMonth(month.date))) {
          return acc + sub.price;
        }
        return acc;
      }, 0);
      
      return { name: month.label.charAt(0).toUpperCase() + month.label.slice(1), total };
    });
  
    return monthlyTotals;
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
      <AppHeader
        onAddSubscription={handleAdd}
        onImport={handleImport}
        onExport={handleExport}
      />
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
          onShowInstructions={handleShowInstructions}
        />
      </div>
      <SubscriptionForm
        key={editingSubscription?.id ?? 'new'}
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        subscription={editingSubscription}
      />
      {instructionsSubscription && (
        <UnsubscribeInstructions
            serviceName={instructionsSubscription.name}
            isOpen={!!instructionsSubscription}
            onOpenChange={(isOpen) => {
                if (!isOpen) setInstructionsSubscription(null);
            }}
        />
      )}
    </div>
  );
}
