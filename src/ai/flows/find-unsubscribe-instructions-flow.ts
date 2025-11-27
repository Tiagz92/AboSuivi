'use server';
/**
 * @fileOverview A flow to find step-by-step instructions to unsubscribe from a service.
 *
 * - findUnsubscribeInstructions - A function that finds the unsubscribe instructions.
 * - FindUnsubscribeInstructionsInput - The input type for the findUnsubscribeInstructions function.
 * - FindUnsubscribeInstructionsOutput - The return type for the findUnsubscribeInstructions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FindUnsubscribeInstructionsInputSchema = z.object({
  serviceName: z.string().describe('The name of the subscription service.'),
});
export type FindUnsubscribeInstructionsInput = z.infer<typeof FindUnsubscribeInstructionsInputSchema>;

const FindUnsubscribeInstructionsOutputSchema = z.object({
    instructions: z.array(z.string()).describe('A list of step-by-step instructions to unsubscribe from the service.'),
    url: z.string().url().describe('The most likely unsubscribe URL for the service.')
});
export type FindUnsubscribeInstructionsOutput = z.infer<typeof FindUnsubscribeInstructionsOutputSchema>;

export async function findUnsubscribeInstructions(input: FindUnsubscribeInstructionsInput): Promise<FindUnsubscribeInstructionsOutput> {
  return findUnsubscribeInstructionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'findUnsubscribeInstructionsPrompt',
  input: {schema: FindUnsubscribeInstructionsInputSchema},
  output: {schema: FindUnsubscribeInstructionsOutputSchema},
  prompt: `You are an expert at finding how to unsubscribe from online services.
Based on the service name provided, find the most direct and reliable URL to manage or cancel a subscription for that service, and provide clear, step-by-step instructions.
The URL should preferably lead to a login page or account management page where the user can cancel their subscription.
The instructions should be a simple list of actions to take. For example: "1. Go to your account settings. 2. Click on 'Subscription'. 3. Click 'Cancel'".

Service Name: {{{serviceName}}}`,
});

const findUnsubscribeInstructionsFlow = ai.defineFlow(
  {
    name: 'findUnsubscribeInstructionsFlow',
    inputSchema: FindUnsubscribeInstructionsInputSchema,
    outputSchema: FindUnsubscribeInstructionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
