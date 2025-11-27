import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

type AppHeaderProps = {
  onAddSubscription: () => void;
};

export function AppHeader({ onAddSubscription }: AppHeaderProps) {
  return (
    <header className="flex items-center justify-between py-4 border-b-2 border-primary/20">
      <h1 className="text-3xl md:text-4xl font-bold font-headline text-primary">Sub-lime</h1>
      <Button onClick={onAddSubscription} size="lg">
        <PlusCircle className="mr-2 h-5 w-5" />
        <span className="hidden md:inline">Ajouter un abonnement</span>
        <span className="md:hidden">Ajouter</span>
      </Button>
    </header>
  );
}
