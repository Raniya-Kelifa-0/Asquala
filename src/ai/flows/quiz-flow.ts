'use server';
/**
 * @fileOverview An AI flow for generating various types of quizzes from text content.
 *
 * - generateQuiz - A function that handles the quiz generation process.
 * - GenerateQuizInput - The input type for the generateQuiz function.
 * - GenerateQuizOutput - The return type for the generateQuiz function.
 */

import { ai } from '@/ai/genkit';
import { GenerateQuizInputSchema, GenerateQuizOutputSchema, type GenerateQuizInput, type GenerateQuizOutput } from '@/app/teacher/quizzes/generate/schema';

const quizPrompt = ai.definePrompt({
  name: 'quizPrompt',
  input: { schema: GenerateQuizInputSchema },
  output: { schema: GenerateQuizOutputSchema },
  prompt: `You are an expert in creating educational materials. Based on the following text content, please generate a quiz with {{{numQuestions}}} questions.

The quiz should consist of the following question types: {{{quizType}}}.

If the type is "Mixed" or if multiple types are provided, generate a fair share of different question types from the list provided. For "Matching" questions, generate one matching set as a single question entity.

Text Content:
---
{{{content}}}
---
`,
});

const quizFlow = ai.defineFlow(
  {
    name: 'quizFlow',
    inputSchema: GenerateQuizInputSchema,
    outputSchema: GenerateQuizOutputSchema,
  },
  async (input) => {
    const { output } = await quizPrompt(input);
    return output!;
  }
);

export async function generateQuiz(
  input: GenerateQuizInput
): Promise<GenerateQuizOutput> {
  return quizFlow(input);
}
