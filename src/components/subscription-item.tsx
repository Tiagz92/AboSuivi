"use client";

import { useMemo, useState } from 'react';
import type { Subscription } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Edit, Trash2, Link as LinkIcon, CheckCircle, HelpCircle, MoreVertical } from "lucide-react";
import { differenceInDays, format, isPast } from 'date-fns';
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';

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
    isCommitmentOver
  } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const renewalDate = new Date(subscription.renewalDate);
    const daysUntilRenewal = differenceInDays(renewalDate, today);
    const isRenewalSoon = daysUntilRenewal >= 0 && daysUntilRenewal <= 3;

    let commitmentEndDate: Date | null = null;
    let isCommitmentOver = false;
    if (subscription.cancellationDeadline) {
      commitmentEndDate = new Date(subscription.cancellationDeadline);
      isCommitmentOver = isPast(commitmentEndDate);
    }
    
    return { 
      renewalDate, 
      daysUntilRenewal, 
      isRenewalSoon, 
      commitmentEndDate, 
      isCommitmentOver
    };
  }, [subscription]);


  return (
    <>
      <Card className={cn(
        "flex flex-col md:flex-row items-start md:items-center justify-between p-4 gap-4 transition-shadow hover:shadow-lg",
        isRenewalSoon && "ring-2 ring-primary/50"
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
            <p className="text-foreground font-semibold text-xl">
              {subscription.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
            </p>
            {subscription.category && <Badge variant="secondary">{subscription.category}</Badge>}
          </div>
        </div>
        <div className="text-left md:text-right flex-shrink-0 space-y-1">
          <div>
            <p className="text-sm text-muted-foreground">Renouvellement le</p>
            <p className={cn("font-semibold", isRenewalSoon && "text-primary")}>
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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Plus d'actions">
                <MoreVertical className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(subscription)}>
                <Edit className="mr-2 h-4 w-4" />
                <span>Modifier</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setIsDeleteDialogOpen(true)} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Supprimer</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
