'use server';
/**
 * @fileOverview An AI flow for generating grade-appropriate explanations of lesson content.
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
  explanation: z.string().describe('A well-structured answer with proper Markdown formatting.'),
});
export type GenerateExplanationOutput = z.infer<typeof GenerateExplanationOutputSchema>;

const explanationPrompt = ai.definePrompt({
  name: 'explanationPrompt',
  model: 'googleai/gemini-2.5-flash',
  input: { schema: GenerateExplanationInputSchema },
  output: { schema: GenerateExplanationOutputSchema },
  prompt: `CRITICAL: You MUST format your response with proper Markdown spacing and structure. 

STUDENT: {{{studentGrade}}}
QUESTION: "{{{question}}}"
CONTEXT: {{{lessonContent}}}

FORMATTING RULES - YOU MUST FOLLOW THESE:
1. ALWAYS put TWO newlines after headings: # Heading↩↩
2. ALWAYS put TWO newlines after subheadings: ## Subheading↩↩  
3. Use ONE newline between paragraphs
4. NEVER put headings on the same line as previous content
5. Use proper spacing around lists

EXAMPLE OF CORRECT FORMATTING:
# Answer↩↩
## Main Concept↩↩
This is the first paragraph explaining the main concept. It should be clear and concise.↩↩
## Key Points↩↩
- Point one with explanation↩
- Point two with more details↩
- Point three if needed↩↩
## Step by Step↩↩
1. First step description↩
2. Second step explanation↩
3. Third step details↩↩

NOW GENERATE THE RESPONSE for the student's question about food production. Make sure EVERY heading has two newlines after it and proper spacing.↩↩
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
    
    if (output && output.explanation) {
      // Aggressive formatting cleanup
      const cleanedExplanation = output.explanation
        // Fix heading spacing - ensure two newlines after headings
        .replace(/(#+ .*?)(\n)(?!#)/g, '$1\n\n')
        // Fix multiple headings on same line
        .replace(/(##.*?)(#+ )/g, '$1\n\n$2')
        // Ensure proper list spacing
        .replace(/(\n)([-*•]|\d+\.)/g, '\n$2')
        // Remove excessive blank lines but keep structure
        .replace(/\n\s*\n\s*\n/g, '\n\n')
        // Ensure at least one blank line after each major section
        .replace(/(## .*?\n)(?=\S)/g, '$1\n');
      
      return { explanation: cleanedExplanation };
    }
    
    return output!;
  }
);

export async function generateExplanation(
  input: GenerateExplanationInput
): Promise<string> {
  const result = await explanationFlow(input);
  return result.explanation;
}
