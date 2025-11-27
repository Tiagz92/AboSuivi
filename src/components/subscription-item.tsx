"use client";

import { useMemo, useState } from 'react';
import type { Subscription } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Edit, Trash2, Link as LinkIcon, CheckCircle, HelpCircle, AlertTriangle, Clock } from "lucide-react";
import { differenceInDays, format, isFuture, isPast, isToday } from 'date-fns';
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

type SubscriptionItemProps = {
  subscription: Subscription;
  onEdit: (subscription: Subscription) => void;
  onDelete: (id: string) => void;
  onShowInstructions: (subscription: Subscription) => void;
};

export function SubscriptionItem({ subscription, onEdit, onDelete, onShowInstructions }: SubscriptionItemProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { 
    renewalDate, 
    daysUntilRenewal, 
    isRenewalSoon,
    commitmentEndDate, 
    isCommitmentOver,
    cancellationDeadline,
    isCancellationUrgent,
    isCancellationLate,
    cancellationInfo
  } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const renewalDate = new Date(subscription.renewalDate);
    const daysUntilRenewal = differenceInDays(renewalDate, today);
    const isRenewalSoon = daysUntilRenewal >= 0 && daysUntilRenewal <= 7;

    let commitmentEndDate: Date | null = null;
    let isCommitmentOver = false;
    if (subscription.cancellationDeadline) {
      commitmentEndDate = new Date(subscription.cancellationDeadline);
      isCommitmentOver = isPast(commitmentEndDate);
    }
    
    let cancellationDeadline: Date | null = null;
    let isCancellationUrgent = false;
    let isCancellationLate = false;
    let cancellationInfo = "";

    if (subscription.cancellationNoticePeriod && subscription.renewalDate) {
        cancellationDeadline = new Date(new Date(subscription.renewalDate).setMonth(new Date(subscription.renewalDate).getMonth() - subscription.cancellationNoticePeriod));
        
        if (isFuture(cancellationDeadline) || isToday(cancellationDeadline)) {
            const daysLeft = differenceInDays(cancellationDeadline, today);
            if (daysLeft <= 7) {
                isCancellationUrgent = true;
                cancellationInfo = `Résiliez avant le ${format(cancellationDeadline, 'dd/MM/yyyy')} !`;
            } else {
                cancellationInfo = `Date limite de résiliation: ${format(cancellationDeadline, 'dd/MM/yyyy')}`;
            }
        } else {
            isCancellationLate = true;
            cancellationInfo = `Date limite de résiliation dépassée (${format(cancellationDeadline, 'dd/MM/yyyy')})`;
        }
    }

    return { 
      renewalDate, 
      daysUntilRenewal, 
      isRenewalSoon, 
      commitmentEndDate, 
      isCommitmentOver,
      cancellationDeadline,
      isCancellationUrgent,
      isCancellationLate,
      cancellationInfo
    };
  }, [subscription]);


  return (
    <div>
      <Card className={cn(
        "flex flex-col md:flex-row items-start md:items-center justify-between p-4 gap-4 transition-all duration-300",
        isRenewalSoon && "border-blue-500/50",
        isCancellationUrgent && "border-yellow-500/50",
        isCancellationLate && "border-red-500/50"
      )}>
        <div className="flex-1 space-y-2">
          <p className="font-bold text-lg flex items-center gap-2">
            <span>{subscription.name}</span>
            {isCommitmentOver && (
               <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>La période d'engagement est terminée.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </p>
          <div className='flex items-center flex-wrap gap-2'>
            <p className="text-primary font-semibold text-xl">
              {subscription.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
            </p>
            {subscription.category && <Badge variant="secondary">{subscription.category}</Badge>}
          </div>
          {cancellationInfo && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                    <div className={cn("flex items-center gap-1 text-xs cursor-default", {
                        "text-yellow-600": isCancellationUrgent,
                        "text-red-600": isCancellationLate,
                        "text-muted-foreground": !isCancellationUrgent && !isCancellationLate,
                    })}>
                        {isCancellationUrgent && <Clock className="h-3 w-3" />}
                        {isCancellationLate && <AlertTriangle className="h-3 w-3" />}
                        <span>{cancellationInfo}</span>
                    </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Basé sur un préavis de {subscription.cancellationNoticePeriod} mois avant le renouvellement.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
        <div className="text-left md:text-right flex-shrink-0 space-y-1">
          <div>
            <p className="text-sm text-muted-foreground">Renouvellement le</p>
            <p className={cn("font-semibold", isRenewalSoon && "text-blue-600")}>
              {format(renewalDate, 'dd MMMM yyyy', { locale: fr })}
            </p>
          </div>
          {commitmentEndDate && !isCommitmentOver && (
            <div>
              <p className="text-sm text-muted-foreground">Engagé jusqu'au</p>
              <p className="font-semibold">
                {format(commitmentEndDate, 'dd MMMM yyyy', { locale: fr })}
              </p>
            </div>
          )}
        </div>
        <div className="flex gap-2 self-end md:self-center">
            <Button variant="outline" size="icon" onClick={() => onShowInstructions(subscription)} aria-label="Aide pour la résiliation">
                <HelpCircle className="h-5 w-5" />
            </Button>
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
          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/90" aria-label="Supprimer l'abonnement" onClick={() => setIsDeleteDialogOpen(true)}>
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
    </div>
  );
}
