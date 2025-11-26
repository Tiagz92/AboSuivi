"use client";

import { useState } from 'react';
import type { Subscription } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Edit, Trash2, Link as LinkIcon } from "lucide-react";
import { differenceInDays, format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from './ui/badge';

type SubscriptionItemProps = {
  subscription: Subscription;
  onEdit: (subscription: Subscription) => void;
  onDelete: (id: string) => void;
};

export function SubscriptionItem({ subscription, onEdit, onDelete }: SubscriptionItemProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const renewalDate = new Date(subscription.renewalDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const daysUntilRenewal = differenceInDays(renewalDate, today);
  
  const isSoon = daysUntilRenewal >= 0 && daysUntilRenewal <= 3;

  return (
    <>
      <Card className={cn(
        "flex flex-col md:flex-row items-start md:items-center justify-between p-4 gap-4 shadow-md transition-all duration-300",
        isSoon && "border-destructive ring-2 ring-destructive/50 animate-pulse"
      )}>
        <div className="flex-1 space-y-2">
          <p className="font-bold text-lg">{subscription.name}</p>
          <div className='flex items-center gap-2'>
            <p className="text-primary font-semibold text-xl">
              {subscription.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
            </p>
            {subscription.category && <Badge variant="secondary">{subscription.category}</Badge>}
          </div>
        </div>
        <div className="text-left md:text-right flex-shrink-0">
          <p className="text-sm text-muted-foreground">Renouvellement le</p>
          <p className={cn("font-semibold", isSoon && "text-destructive font-bold")}>
            {format(renewalDate, 'dd MMMM yyyy', { locale: fr })}
          </p>
        </div>
        <div className="flex gap-2 self-end md:self-center">
          {subscription.unsubscribeUrl && (
            <Button variant="outline" size="icon" asChild>
              <a href={subscription.unsubscribeUrl} target="_blank" rel="noopener noreferrer" aria-label="Se désabonner">
                <LinkIcon className="h-5 w-5" />
              </a>
            </Button>
          )}
          <Button variant="ghost" size="icon" aria-label="Modifier l'abonnement" onClick={() => onEdit(subscription)}>
            <Edit className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" aria-label="Supprimer l'abonnement" onClick={() => setIsDeleteDialogOpen(true)}>
            <Trash2 className="h-5 w-5" />
          </Button>
        </div>
      </Card>
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous absolument sûr?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action ne peut pas être annulée. Cela supprimera définitivement votre abonnement "{subscription.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={() => onDelete(subscription.id)} className={buttonVariants({ variant: "destructive" })}>
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
