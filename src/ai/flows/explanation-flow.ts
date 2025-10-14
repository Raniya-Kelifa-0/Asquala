
'use server';
/**
 * @fileOverview An AI flow for generating grade-appropriate explanations of lesson content.
 *
 * - generateExplanation - A function that handles the explanation generation process.
 * - GenerateExplanationInput - The input type for the generateExplanation function.
 * - GenerateExplanationOutput - The return type for the generateExplanation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateExplanationInputSchema = z.object({
  lessonContent: z.string().describe('The selected text content from the lesson page.'),
  studentGrade: z.string().describe("The student's grade level (e.g., 'Grade 5', 'Grade 11')."),
  question: z.string().describe("The student's question about the content."),
});
export type GenerateExplanationInput = z.infer<typeof GenerateExplanationInputSchema>;

const GenerateExplanationOutputSchema = z.object({
  explanation: z
    .string()
    .describe('A helpful answer to the student\'s question, tailored to their grade level and based only on the provided text.'),
});
export type GenerateExplanationOutput = z.infer<
  typeof GenerateExplanationOutputSchema
>;

const explanationPrompt = ai.definePrompt({
  name: 'explanationPrompt',
  model: 'googleai/gemini-2.5-flash',
  input: { schema: GenerateExplanationInputSchema },
  output: { schema: GenerateExplanationOutputSchema },
  prompt: `You are a helpful reading assistant chatbot for a student.
Your task is to answer the student's question based *ONLY* on the provided page content.
The student is in {{{studentGrade}}}.

If the answer to the question is not in the provided page content, you MUST state that you cannot answer based on the text. Do not make up information.

Page Content:
---
{{{lessonContent}}}
---

Student's Question:
"{{{question}}}"

You MUST adapt your answer to be suitable for the student's grade level.
For younger students (e.g., Grade 1-6), use simple vocabulary, short sentences, and relatable analogies.
For older students (e.g., Grade 7-12), you can use more technical terms and complex sentences, but still aim for clarity.

Generate a clear and helpful answer to the student's question.
`,
});

const explanationFlow = ai.defineFlow(
  {
    name: 'explanationFlow',
    inputSchema: GenerateExplanationInputSchema,
    outputSchema: GenerateExplanationOutputSchema,
  },
  async (input) => {
    const { output } = await explanationPrompt(input);
    return output!;
  }
);

export async function generateExplanation(
  input: GenerateExplanationInput
): Promise<GenerateExplanationOutput> {
  return explanationFlow(input);
}
