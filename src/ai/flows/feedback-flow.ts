'use server';

/**
 * @fileOverview An AI flow for generating feedback on student submissions.
 *
 * - generateFeedback - A function that handles the feedback generation process.
 * - GenerateFeedbackInput - The input type for the generateFeedback function.
 * - GenerateFeedbackOutput - The return type for the generateFeedback function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateFeedbackInputSchema = z.object({
  topic: z.string().describe('The topic or title of the assignment.'),
  submission: z.string().describe("The student's full submission text."),
});
export type GenerateFeedbackInput = z.infer<typeof GenerateFeedbackInputSchema>;

const GenerateFeedbackOutputSchema = z.object({
  feedback: z
    .string()
    .describe('The constructive feedback for the student, written in a helpful and encouraging tone.'),
});
export type GenerateFeedbackOutput = z.infer<
  typeof GenerateFeedbackOutputSchema
>;

const feedbackPrompt = ai.definePrompt({
  name: 'feedbackPrompt',
  input: { schema: GenerateFeedbackInputSchema },
  output: { schema: GenerateFeedbackOutputSchema },
  prompt: `You are a helpful and encouraging teacher providing feedback on a student's assignment.

Assignment Topic: {{{topic}}}

Student's Submission:
---
{{{submission}}}
---

Please provide constructive feedback. Start by highlighting something positive about the submission. Then, provide specific suggestions for improvement. Keep the tone positive and motivational. Address the student directly.
`,
});

const feedbackFlow = ai.defineFlow(
  {
    name: 'feedbackFlow',
    inputSchema: GenerateFeedbackInputSchema,
    outputSchema: GenerateFeedbackOutputSchema,
  },
  async (input) => {
    const { output } = await feedbackPrompt(input);
    return output!;
  }
);

export async function generateFeedback(
  input: GenerateFeedbackInput
): Promise<GenerateFeedbackOutput> {
  return feedbackFlow(input);
}
