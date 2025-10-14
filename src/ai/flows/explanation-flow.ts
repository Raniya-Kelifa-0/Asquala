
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
  lessonContent: z.string().describe('The selected text content from the lesson.'),
  studentGrade: z.string().describe("The student's grade level (e.g., 'Grade 5', 'Grade 11')."),
});
export type GenerateExplanationInput = z.infer<typeof GenerateExplanationInputSchema>;

const GenerateExplanationOutputSchema = z.object({
  explanation: z
    .string()
    .describe('A helpful explanation of the selected text, tailored to the student\'s grade level.'),
});
export type GenerateExplanationOutput = z.infer<
  typeof GenerateExplanationOutputSchema
>;

const explanationPrompt = ai.definePrompt({
  name: 'explanationPrompt',
  input: { schema: GenerateExplanationInputSchema },
  output: { schema: GenerateExplanationOutputSchema },
  prompt: `You are a friendly and skilled AI Tutor. Your task is to explain a piece of text from a textbook to a student.

You MUST adapt your explanation to be suitable for the student's grade level, which is: {{{studentGrade}}}.

For younger students (e.g., Grade 1-6), use simple vocabulary, short sentences, and relatable analogies.
For older students (e.g., Grade 7-12), you can use more technical terms and complex sentences, but still aim for clarity.

Here is the text you need to explain:
---
{{{lessonContent}}}
---

Generate a clear and helpful explanation of this content for a {{{studentGrade}}} student.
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
