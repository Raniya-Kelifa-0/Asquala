'use server';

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
  prompt: `You are an expert tutor helping a {{{studentGrade}}} student.

STUDENT'S QUESTION: "{{{question}}}"

RELEVANT LESSON CONTEXT:
{{{lessonContent}}}

CRITICAL: You MUST use DOUBLE NEWLINES after every heading and section.

Follow this EXACT structure with PROPER SPACING:

# Answer

## 💡 Quick Overview
[1-2 sentence summary of the answer]

## 📚 Detailed Explanation
[2-3 short paragraphs explaining the concept clearly]

## 🔑 Key Takeaways
- [Point 1]
- [Point 2] 
- [Point 3]

## 🛠️ Practical Tips
- [Tip 1 with emoji]
- [Tip 2 with emoji]
- [Tip 3 with emoji]

## 💬 Example
[One concrete example that relates to student's life]

Remember: Press ENTER twice after each heading and section!`,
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
      // AGGRESSIVE formatting fix - completely restructure the response
      const cleanedExplanation = fixAllFormatting(output.explanation);
      return { explanation: cleanedExplanation };
    }
    
    return { 
      explanation: `# Answer\n\n## 💡 Quick Overview\nI'm here to help explain your question!\n\n## 📚 Detailed Explanation\nLet me break this down for you in a way that's easy to understand.\n\n## 🔑 Key Takeaways\n- Learning takes practice\n- Ask questions when confused\n- Review helps understanding\n\n## 🛠️ Practical Tips\n- 📖 Read carefully\n- ✏️ Take notes\n- 🔄 Review regularly\n\n## 💬 Example\nFor example, when learning new concepts, try to relate them to things you already know.`
    };
  }
);

function fixAllFormatting(text: string): string {
  let result = text;
  
  // Fix main heading spacing
  result = result.replace(/^# Answer\s*##/, '# Answer\n\n##');
  result = result.replace(/^# Answer\s*$/, '# Answer\n\n');
  
  // Fix all section headings with aggressive replacement
  const sections = [
    '## 💡 Quick Overview',
    '## 📚 Detailed Explanation', 
    '## 🔑 Key Takeaways',
    '## 🛠️ Practical Tips',
    '## 💬 Example'
  ];
  
  sections.forEach(section => {
    // Replace section without proper spacing
    const regex = new RegExp(`(${section.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\s*`, 'g');
    result = result.replace(regex, `${section}\n\n`);
  });
  
  // Ensure double newlines after each section
  result = result.replace(/(## [^\n]+)\n([^#])/g, '$1\n\n$2');
  
  // Fix list formatting
  result = result.replace(/(## 🔑 Key Takeaways\n\n)([^-])/, '$1- ');
  result = result.replace(/(## 🛠️ Practical Tips\n\n)([^-])/, '$1- ');
  
  // Clean up multiple newlines but preserve structure
  result = result.replace(/\n{3,}/g, '\n\n');
  
  return result.trim();
}

export async function generateExplanation(
  input: GenerateExplanationInput
): Promise<GenerateExplanationOutput> {
  const result = await explanationFlow(input);
  return result;
}
