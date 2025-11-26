'use server';
/**
 * @fileOverview A flow to find the unsubscribe URL for a service.
 *
 * - findUnsubscribeUrl - A function that finds the unsubscribe URL.
 * - FindUnsubscribeUrlInput - The input type for the findUnsubscribeUrl function.
 * - FindUnsubscribeUrlOutput - The return type for the findUnsubscribeUrl function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FindUnsubscribeUrlInputSchema = z.object({
  serviceName: z.string().describe('The name of the subscription service.'),
});
export type FindUnsubscribeUrlInput = z.infer<typeof FindUnsubscribeUrlInputSchema>;

const FindUnsubscribeUrlOutputSchema = z.object({
  url: z.string().describe('The most likely unsubscribe URL for the service.'),
});
export type FindUnsubscribeUrlOutput = z.infer<typeof FindUnsubscribeUrlOutputSchema>;

export async function findUnsubscribeUrl(input: FindUnsubscribeUrlInput): Promise<FindUnsubscribeUrlOutput> {
  return findUnsubscribeUrlFlow(input);
}

const prompt = ai.definePrompt({
  name: 'findUnsubscribeUrlPrompt',
  input: {schema: FindUnsubscribeUrlInputSchema},
  output: {schema: FindUnsubscribeUrlOutputSchema},
  prompt: `You are an expert at finding how to unsubscribe from online services.
Based on the service name provided, find the most direct and reliable URL to manage or cancel a subscription for that service.
The URL should preferably lead to a login page or account management page where the user can cancel their subscription.

Service Name: {{{serviceName}}}`,
});

const findUnsubscribeUrlFlow = ai.defineFlow(
  {
    name: 'findUnsubscribeUrlFlow',
    inputSchema: FindUnsubscribeUrlInputSchema,
    outputSchema: FindUnsubscribeUrlOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
