"use client"

import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { CalendarIcon, Sparkles } from "lucide-react";

import type { Subscription } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { findUnsubscribeUrl } from "@/ai/flows/find-unsubscribe-url-flow";
import { useToast } from "@/hooks/use-toast";

const subscriptionCategories = ["Divertissement", "Travail", "Personnel", "Autre"] as const;

const formSchema = z.object({
  name: z.string().min(2, { message: "Le nom doit contenir au moins 2 caractères." }),
  price: z.coerce.number().positive({ message: "Le prix doit être un nombre positif." }),
  renewalDate: z.date({
    required_error: "Une date de renouvellement est requise.",
  }),
  category: z.enum(subscriptionCategories, {
    required_error: "Veuillez sélectionner une catégorie.",
  }),
  unsubscribeUrl: z.string().url({ message: "Veuillez entrer une URL valide." }).optional().or(z.literal('')),
  cancellationDeadline: z.date().optional(),
});

type SubscriptionFormValues = z.infer<typeof formSchema>;

type SubscriptionFormProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: SubscriptionFormValues) => void;
  subscription: Subscription | null;
};

export function SubscriptionForm({ isOpen, onOpenChange, onSubmit, subscription }: SubscriptionFormProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const form = useForm<SubscriptionFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      price: 0,
      renewalDate: undefined,
      category: undefined,
      unsubscribeUrl: '',
      cancellationDeadline: undefined,
    }
  });

  useEffect(() => {
    if (isOpen) {
      if (subscription) {
        const category = subscriptionCategories.includes(subscription.category as any) 
          ? subscription.category as typeof subscriptionCategories[number]
          : "Autre";
        form.reset({
          name: subscription.name,
          price: subscription.price,
          renewalDate: subscription.renewalDate ? new Date(subscription.renewalDate) : new Date(),
          category: category,
          unsubscribeUrl: subscription.unsubscribeUrl || '',
          cancellationDeadline: subscription.cancellationDeadline ? new Date(subscription.cancellationDeadline) : undefined,
        });
      } else {
        form.reset({
          name: '',
          price: 0,
          renewalDate: new Date(),
          category: undefined,
          unsubscribeUrl: '',
          cancellationDeadline: undefined,
        });
      }
    }
  }, [subscription, isOpen, form]);

  const handleFindUrl = () => {
    const serviceName = form.getValues("name");
    if (!serviceName) {
      toast({
        title: "Erreur",
        description: "Veuillez d'abord entrer le nom de l'abonnement.",
        variant: "destructive",
      });
      return;
    }

    startTransition(async () => {
      try {
        const result = await findUnsubscribeUrl({ serviceName });
        if (result.url) {
          form.setValue("unsubscribeUrl", result.url);
          toast({
            title: "Lien trouvé !",
            description: "Le lien de désabonnement a été ajouté.",
          });
        } else {
          throw new Error("No URL found");
        }
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Impossible de trouver le lien de désabonnement pour ce service.",
          variant: "destructive",
        });
      }
    });
  };

  const handleSubmit = (values: SubscriptionFormValues) => {
    onSubmit(values);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{subscription ? "Modifier" : "Ajouter"} un abonnement</DialogTitle>
          <DialogDescription>
            Remplissez les détails de votre abonnement ci-dessous.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom de l'abonnement</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Netflix, Spotify..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Catégorie</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez une catégorie" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {subscriptionCategories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prix Mensuel (€)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" placeholder="Ex: 9.99" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="renewalDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Prochain renouvellement</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP", { locale: fr })
                            ) : (
                              <span>Choisissez une date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date < new Date(new Date().setHours(0,0,0,0))
                          }
                          initialFocus
                          locale={fr}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cancellationDeadline"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Fin d'engagement le</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP", { locale: fr })
                            ) : (
                              <span>Optionnel</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                           disabled={(date) =>
                            date < new Date(new Date().setHours(0,0,0,0))
                          }
                          initialFocus
                          locale={fr}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="unsubscribeUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lien de désabonnement (optionnel)</FormLabel>
                  <div className="flex gap-2">
                    <FormControl>
                      <Input type="url" placeholder="https://..." {...field} />
                    </FormControl>
                    <Button type="button" variant="outline" size="icon" onClick={handleFindUrl} disabled={isPending}>
                      <Sparkles className={cn("h-4 w-4", isPending && "animate-spin")} />
                      <span className="sr-only">Trouver le lien</span>
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Annuler</Button>
                <Button type="submit">Sauvegarder</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
