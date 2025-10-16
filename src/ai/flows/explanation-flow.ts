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
  explanation: z
    .string()
    .describe('A well-structured answer to the student\'s question with proper formatting.'),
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
Your task is to answer the student's question in a clear, structured, and helpful way.
The student is in {{{studentGrade}}}.

The student is currently viewing a page with the following content. Use this as context for the question, but do not be limited by it. You can use your general knowledge to answer questions, especially for solving exercises or explaining broader concepts.

Page Content:
---
{{{lessonContent}}}
---

Student's Question:
"{{{question}}}"

CRITICAL FORMATTING REQUIREMENTS:
You MUST format your response using proper Markdown with clear structure:

1. **Start with a clear heading** (# Answer) to introduce your response
2. **Use subheadings** (##) for different sections or main points
3. **Break information into short paragraphs** (2-3 sentences max)
4. **Use bullet points** (-) for lists of features, facts, or key ideas
5. **Use numbered lists** (1., 2., 3.) for step-by-step instructions or sequences
6. **Use bold text** (**important terms**) to highlight key concepts
7. **Use italics** (*emphasis*) for subtle emphasis
8. **Include clear spacing** between different elements

GRADE LEVEL ADAPTATION:
- For younger students (Grade 1-6): Use simple vocabulary, short sentences, and relatable analogies. Include more examples.
- For older students (Grade 7-12): You can use more technical terms but still aim for clarity and structure.

FOR EXERCISES OR PROBLEM-SOLVING:
If the question involves solving a problem, structure it like this:
# Answer
## Step 1: Understand the Problem
[Brief explanation]
## Step 2: [Next Step Name]
[Explanation]
## Step 3: [Final Step]
[Explanation and answer]

FOR CONCEPT EXPLANATIONS:
Structure it like this:
# Answer
## Main Concept
[Clear definition]
## Key Points
- Point 1
- Point 2
- Point 3
## Examples
[Relevant examples]

Make sure your response is well-organized, easy to follow, and directly addresses the student's question. Use plenty of white space and clear section breaks to make it readable.

Generate your response now:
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
    
    // Add post-processing to ensure proper formatting
    if (output && output.explanation) {
      // Clean up any formatting issues
      const cleanedExplanation = output.explanation
        .replace(/\n\s*\n\s*\n/g, '\n\n') // Remove excessive blank lines
        .replace(/#{3,}/g, '##') // Limit to maximum ## headings
        .trim();
      
      return { explanation: cleanedExplanation };
    }
    
    return output!;
  }
);

export async function generateExplanation(
  input: GenerateExplanationInput
): Promise<GenerateExplanationOutput> {
  return explanationFlow(input);
}
