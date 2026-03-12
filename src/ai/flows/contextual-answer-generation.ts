'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating contextual answers to user questions
 * based on provided document sections.
 *
 * - contextualAnswerGeneration - A function that generates an answer based on context.
 * - ContextualAnswerGenerationInput - The input type for the contextualAnswerGeneration function.
 * - ContextualAnswerGenerationOutput - The return type for the contextualAnswerGeneration function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ContextualAnswerGenerationInputSchema = z.object({
  question: z.string().describe('The natural language question asked by the user.'),
  context: z.array(z.string()).describe('An array of relevant text sections from the PDF document.'),
});
export type ContextualAnswerGenerationInput = z.infer<typeof ContextualAnswerGenerationInputSchema>;

const ContextualAnswerGenerationOutputSchema = z.object({
  answer: z.string().describe('A concise and accurate answer to the question, based solely on the provided context.'),
});
export type ContextualAnswerGenerationOutput = z.infer<typeof ContextualAnswerGenerationOutputSchema>;

export async function contextualAnswerGeneration(
  input: ContextualAnswerGenerationInput
): Promise<ContextualAnswerGenerationOutput> {
  return contextualAnswerGenerationFlow(input);
}

const contextualAnswerPrompt = ai.definePrompt({
  name: 'contextualAnswerPrompt',
  input: {schema: ContextualAnswerGenerationInputSchema},
  output: {schema: ContextualAnswerGenerationOutputSchema},
  prompt: `You are an intelligent document question-answering system.
Your task is to answer the user's question ONLY using the provided document context.
Do NOT use any external knowledge. If the answer cannot be found in the provided context, state that explicitly.

Question: {{{question}}}

Document Context:
{{#each context}}
- {{{this}}}
{{/each}}

Please provide a concise and accurate answer.`,
});

const contextualAnswerGenerationFlow = ai.defineFlow(
  {
    name: 'contextualAnswerGenerationFlow',
    inputSchema: ContextualAnswerGenerationInputSchema,
    outputSchema: ContextualAnswerGenerationOutputSchema,
  },
  async input => {
    const {output} = await contextualAnswerPrompt(input);
    return output!;
  }
);
