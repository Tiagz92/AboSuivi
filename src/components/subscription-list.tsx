import type { Subscription } from "@/lib/types";
import { SubscriptionItem } from "./subscription-item";
import { Card, CardContent } from "./ui/card";
import { List } from "lucide-react";

type SubscriptionListProps = {
  subscriptions: Subscription[];
  onEdit: (subscription: Subscription) => void;
  onDelete: (id: string) => void;
  onShowInstructions: (subscription: Subscription) => void;
};

export function SubscriptionList({ subscriptions, onEdit, onDelete, onShowInstructions }: SubscriptionListProps) {
  if (subscriptions.length === 0) {
    return (
      <Card className="text-center p-8 md:p-16 shadow-none border-dashed border-border/60">
        <CardContent className="flex flex-col items-center justify-center gap-4">
          <List className="w-16 h-16 text-muted-foreground/50" />
          <div className="space-y-1">
            <h3 className="text-xl font-semibold">Aucun abonnement pour le moment</h3>
            <p className="text-muted-foreground">Cliquez sur "Ajouter" pour commencer à suivre vos dépenses.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const sortedSubscriptions = [...subscriptions].sort((a, b) => new Date(a.renewalDate).getTime() - new Date(b.renewalDate).getTime());

  return (
    <div className="space-y-4">
        <h2 className="text-2xl font-bold font-headline">Vos Abonnements</h2>
        {sortedSubscriptions.map(sub => (
            <SubscriptionItem key={sub.id} subscription={sub} onEdit={onEdit} onDelete={onDelete} onShowInstructions={onShowInstructions}/>
        ))}
    </div>
  );
}
