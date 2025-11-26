import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

// Genkit and the Google AI plugin will automatically use the GEMINI_API_KEY 
// environment variable if it's available.
export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-2.5-flash',
});
