'use server';
/**
 * @fileOverview This file implements a Genkit flow for semantic document retrieval.
 * It takes a user's natural language question and a set of document chunks,
 * then identifies and returns the most relevant chunks.
 *
 * - semanticDocumentRetrieval - A function that handles the semantic retrieval process.
 * - SemanticDocumentRetrievalInput - The input type for the semanticDocumentRetrieval function.
 * - SemanticDocumentRetrievalOutput - The return type for the semanticDocumentRetrieval function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

/**
 * Input schema for the semanticDocumentRetrieval flow.
 * @property question - The natural language question from the user.
 * @property documentChunks - An array of text chunks from the PDF document.
 */
const SemanticDocumentRetrievalInputSchema = z.object({
  question: z.string().describe('The natural language question from the user.'),
  documentChunks: z
    .array(z.string())
    .describe('An array of text chunks from the PDF document.'),
});
export type SemanticDocumentRetrievalInput = z.infer<
  typeof SemanticDocumentRetrievalInputSchema
>;

/**
 * Output schema for the semanticDocumentRetrieval flow.
 * @property relevantChunks - An array of document chunks identified as most relevant to the question.
 */
const SemanticDocumentRetrievalOutputSchema = z.object({
  relevantChunks: z
    .array(z.string())
    .describe(
      'An array of document chunks identified as most relevant to the question.'
    ),
});
export type SemanticDocumentRetrievalOutput = z.infer<
  typeof SemanticDocumentRetrievalOutputSchema
>;

/**
 * Orchestrates the semantic document retrieval process by sending the user's question
 * and document chunks to an LLM to identify the most relevant sections.
 * @param input - The input containing the user's question and document chunks.
 * @returns A promise that resolves to an object containing the relevant document chunks.
 */
export async function semanticDocumentRetrieval(
  input: SemanticDocumentRetrievalInput
): Promise<SemanticDocumentRetrievalOutput> {
  return semanticDocumentRetrievalFlow(input);
}

/**
 * Defines the Genkit prompt for identifying relevant document chunks.
 * It instructs the LLM to act as a retrieval assistant.
 */
const semanticDocumentRetrievalPrompt = ai.definePrompt({
  name: 'semanticDocumentRetrievalPrompt',
  input: {schema: SemanticDocumentRetrievalInputSchema},
  output: {schema: SemanticDocumentRetrievalOutputSchema},
  prompt: `You are a highly intelligent document retrieval assistant. Your task is to analyze a user's question and a list of document chunks, and identify only the chunks that are most relevant to answering the question. Do not answer the question; only provide the relevant document chunks. Prioritize chunks that directly address the core of the question. If no chunks are relevant, return an empty array.

User's Question: {{{question}}}

Document Chunks:
{{#each documentChunks}}
---Chunk Index: {{@index}}---
{{{this}}}
---End Chunk Index: {{@index}}---
{{/each}}

Identify the content of the most relevant chunks that directly address the question. Output your response as a JSON object with a single key, "relevantChunks", whose value is a JSON array of strings. Each string in the array should be the content of a relevant chunk. Ensure the output is valid JSON.

Example:
\`\`\`json
{
  "relevantChunks": [
    "This is the first relevant chunk's content.",
    "This is the second relevant chunk's content."
  ]
}
\`\`\``,
});

/**
 * Defines the Genkit flow for semantic document retrieval.
 * It takes an input of a question and document chunks, then uses a prompt
 * to get the most relevant chunks from the LLM.
 */
const semanticDocumentRetrievalFlow = ai.defineFlow(
  {
    name: 'semanticDocumentRetrievalFlow',
    inputSchema: SemanticDocumentRetrievalInputSchema,
    outputSchema: SemanticDocumentRetrievalOutputSchema,
  },
  async input => {
    const {output} = await semanticDocumentRetrievalPrompt(input);
    return output!;
  }
);
