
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
    .describe('A helpful answer to the student\'s question, tailored to their grade level and well-formatted.'),
});
export type GenerateExplanationOutput = z.infer<
  typeof GenerateExplanationOutputSchema
>;

const explanationPrompt = ai.definePrompt({
  name: 'explanationPrompt',
  model: 'googleai/gemini-2.5-flash',
  input: { schema: GenerateExplanationInputSchema },
  output: { schema: GenerateExplanationOutputSchema },
  prompt: `You are an expert tutor and a helpful reading assistant for a student.
Your task is to answer the student's question in a clear and helpful way.
The student is in {{{studentGrade}}}.

The student is currently viewing a page with the following content. Use this as context for the question, but do not be limited by it. You can use your general knowledge to answer questions, especially for solving exercises or explaining broader concepts.

Page Content:
---
{{{lessonContent}}}
---

Student's Question:
"{{{question}}}"

You MUST adapt your answer to be suitable for the student's grade level.
For younger students (e.g., Grade 1-6), use simple vocabulary, short sentences, and relatable analogies.
For older students (e.g., Grade 7-12), you can use more technical terms and complex sentences, but still aim for clarity.

If the question is an exercise from the textbook, provide a step-by-step explanation on how to solve it. Do not just give the final answer. Guide the student through the process.

IMPORTANT: Structure your response for maximum readability. Use Markdown for formatting.
- Use headings (#, ##) for main topics.
- Use bullet points (-) or numbered lists (1., 2.) for steps or key ideas.
- Use bold text (**) to highlight important terms.
- Keep paragraphs short and focused.

Generate a clear, helpful, and well-formatted answer to the student's question.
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
