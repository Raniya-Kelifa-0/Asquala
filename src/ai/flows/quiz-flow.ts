
'use server';

import { ai } from '@/ai/genkit';
import { GenerateQuizInputSchema, GenerateQuizOutputSchema, type GenerateQuizInput, type GenerateQuizOutput } from '@/app/teacher/quizzes/generate/schema';

// Define the quiz prompt. We have updated the model to the fully qualified ID
// to ensure Genkit correctly resolves the model against the Google GenAI plugin.
const quizPrompt = ai.definePrompt({
  name: 'quizPrompt',
 model: 'googleai/gemini-2.5-flash', // FIXED: Now using fully qualified ID for reliable lookup
  input: { schema: GenerateQuizInputSchema },
  output: { schema: GenerateQuizOutputSchema },
  prompt: `You are an expert in creating educational materials. Based on the following text content, generate a quiz.

Title: "{{#if title}}{{title}}{{else}}A Quiz Based on the Provided Content{{/if}}"
Number of Questions: {{numQuestions}}
Question Types: ${"{{#each quizType}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}"}
{{#if specifications}}
Additional Instructions: {{{specifications}}}
{{/if}}

If "Mixed" or multiple types are provided, distribute questions fairly among the types. For "Matching" questions, generate a single matching set as one question.
If additional instructions are provided, prioritize them when generating questions. For example, if the user asks for calculation-based questions, ensure the questions require calculations.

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
    // Use the prompt to generate content. Genkit automatically handles the model call.
    const { output } = await quizPrompt(input); 
    return output!;
  }
);

// Export the function
export async function generateQuiz(input: GenerateQuizInput): Promise<GenerateQuizOutput> {
  return quizFlow(input);
}
