"use client";

import { useEffect, useState, useTransition } from "react";
import { findUnsubscribeInstructions } from "@/ai/flows/find-unsubscribe-instructions-flow";
import type { FindUnsubscribeInstructionsOutput } from "@/ai/flows/find-unsubscribe-instructions-flow";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, AlertTriangle, Link as LinkIcon } from "lucide-react";
import { Skeleton } from "./ui/skeleton";

type UnsubscribeInstructionsProps = {
  serviceName: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

export function UnsubscribeInstructions({ serviceName, isOpen, onOpenChange }: UnsubscribeInstructionsProps) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<FindUnsubscribeInstructionsOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && serviceName && !result) {
      setError(null);
      startTransition(async () => {
        try {
          const res = await findUnsubscribeInstructions({ serviceName });
          setResult(res);
        } catch (e) {
          setError("Désolé, une erreur est survenue lors de la recherche des instructions.");
        }
      });
    }
  }, [isOpen, serviceName, result]);

  const handleClose = () => {
    onOpenChange(false);
    // Reset state after a short delay to allow for closing animation
    setTimeout(() => {
      setResult(null);
      setError(null);
    }, 300);
  };


  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Résilier {serviceName}</DialogTitle>
          <DialogDescription>
            Instructions de résiliation générées par IA.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {isPending && (
             <div className="space-y-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
             </div>
          )}
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Erreur</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {result && (
            <div className="space-y-4">
              <ol className="list-decimal list-inside space-y-2 text-sm text-foreground">
                {result.instructions.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
              {result.url && (
                <Button asChild className="w-full">
                  <a href={result.url} target="_blank" rel="noopener noreferrer">
                    <LinkIcon className="mr-2 h-4 w-4" />
                    Aller à la page de résiliation
                  </a>
                </Button>
              )}
            </div>
          )}
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={handleClose}>
            Fermer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
