import { Button } from "@/components/ui/button";
import { PlusCircle, Upload, Download } from "lucide-react";

type AppHeaderProps = {
  onAddSubscription: () => void;
  onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onExport: () => void;
};

export function AppHeader({ onAddSubscription, onImport, onExport }: AppHeaderProps) {
  return (
    <header className="flex items-center justify-between py-4 border-b border-border/80 flex-wrap gap-4">
      <h1 className="text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">Sub-lime</h1>
      <div className="flex items-center gap-2">
        <Button onClick={onExport} variant="outline">
            <Download className="mr-2 h-5 w-5" />
            <span className="hidden md:inline">Exporter</span>
        </Button>
        <Button variant="outline" asChild>
          <label htmlFor="import-file">
            <Upload className="mr-2 h-5 w-5" />
            <span className="hidden md:inline">Importer</span>
            <input
                id="import-file"
                type="file"
                accept=".json"
                className="sr-only"
                onChange={onImport}
            />
          </label>
        </Button>
        <Button onClick={onAddSubscription} size="lg">
          <PlusCircle className="mr-2 h-5 w-5" />
          <span className="hidden md:inline">Ajouter</span>
          <span className="md:hidden">Ajouter</span>
        </Button>
      </div>
    </header>
  );
}
