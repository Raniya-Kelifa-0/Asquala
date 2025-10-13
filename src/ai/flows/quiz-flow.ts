
'use server';

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { GenerateQuizInputSchema, GenerateQuizOutputSchema, type GenerateQuizInput, type GenerateQuizOutput } from '@/app/teacher/quizzes/generate/schema';

// Define the quiz prompt using a valid model
const quizPrompt = ai.definePrompt({
  name: 'quizPrompt',
  model: 'models/gemini-1.5-flash-latest' as any, // Use the full model string to ensure the correct API version
  input: { schema: GenerateQuizInputSchema },
  output: { schema: GenerateQuizOutputSchema },
  prompt: `
You are an expert in creating educational materials. Based on the following text content, generate a quiz.

Title: "{{#if title}}{{title}}{{else}}A Quiz Based on the Provided Content{{/if}}"
Number of Questions: {{numQuestions}}

Question Types: ${"{{#each quizType}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}"}

If "Mixed" or multiple types are provided, distribute questions fairly among the types. For "Matching" questions, generate a single matching set as one question.

Text Content:
---
{{{content}}}
---
`
});

// Define the flow
const quizFlow = ai.defineFlow(
  {
    name: 'quizFlow',
    inputSchema: GenerateQuizInputSchema,
    outputSchema: GenerateQuizOutputSchema,
  },
  async (input) => {
    const { output } = await quizPrompt(input); // generateContent under the hood
    return output!;
  }
);

// Export the function
export async function generateQuiz(input: GenerateQuizInput): Promise<GenerateQuizOutput> {
  return quizFlow(input);
}
