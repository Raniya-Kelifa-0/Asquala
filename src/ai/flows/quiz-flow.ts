
'use server';

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { GenerateQuizInputSchema, GenerateQuizOutputSchema, type GenerateQuizInput, type GenerateQuizOutput } from '@/app/teacher/quizzes/generate/schema';

const quizPrompt = ai.definePrompt({
  name: 'quizPrompt',
  model: googleAI.model('gemini-1.5-flash-latest'),
  input: { schema: GenerateQuizInputSchema },
  output: { schema: GenerateQuizOutputSchema },
  prompt: `
You are an expert in creating educational materials. Based on the following text content, please generate a quiz.

The title of the quiz should be "{{#if title}}{{title}}{{else}}A Quiz Based on the Provided Content{{/if}}".
The quiz should have exactly {{numQuestions}} questions.

The quiz should consist of the following question types: ${"{{#each quizType}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}"}.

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

export async function generateQuiz(input: GenerateQuizInput): Promise<GenerateQuizOutput> {
  return quizFlow(input);
}
