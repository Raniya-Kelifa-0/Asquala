'use server';
/**
 * @fileOverview An AI flow for generating various types of quizzes from text content.
 *
 * - generateQuiz - A function that handles the quiz generation process.
 * - GenerateQuizInput - The input type for the generateQuiz function.
 * - GenerateQuizOutput - The return type for the generateQuiz function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const QuizTypeSchema = z.enum([
    'Multiple Choice',
    'True / False',
    'Short Answer',
    'Fill in the Blank',
    'Matching',
    'Mixed',
]);

export const GenerateQuizInputSchema = z.object({
  content: z.string().describe('The text content to generate a quiz from.'),
  numQuestions: z.number().optional().default(5).describe('The number of questions to generate.'),
  quizType: z.union([z.array(QuizTypeSchema), QuizTypeSchema]).default(['Multiple Choice']).describe('The desired type or types of quiz questions.'),
});
export type GenerateQuizInput = z.infer<typeof GenerateQuizInputSchema>;

const MultipleChoiceQuestionSchema = z.object({
    type: z.literal('mcq'),
    question: z.string().describe('The multiple-choice question.'),
    options: z.array(z.string()).describe('An array of 4 possible answers.'),
    answer: z.string().describe('The correct answer from the options.'),
});

const TrueFalseQuestionSchema = z.object({
    type: z.literal('true_false'),
    question: z.string().describe('The statement for the true/false question.'),
    answer: z.boolean().describe('The correct answer (true or false).'),
});

const ShortAnswerQuestionSchema = z.object({
    type: z.literal('short_answer'),
    question: z.string().describe('The short answer question.'),
    answer: z.string().describe('A brief, correct answer.'),
});

const FillBlankQuestionSchema = z.object({
    type: z.literal('fill_blank'),
    question: z.string().describe('The sentence with a blank (represented by "____").'),
    answer: z.string().describe('The word or phrase that fills the blank.'),
});

const MatchingQuestionSchema = z.object({
    type: z.literal('matching'),
    prompt: z.string().describe('The instruction for the matching question (e.g., "Match each term to its definition.").'),
    terms: z.array(z.string()),
    definitions: z.array(z.string()),
    answers: z.record(z.string()).describe('An object mapping each term to its correct definition.'),
});


const AnyQuestionSchema = z.union([
    MultipleChoiceQuestionSchema,
    TrueFalseQuestionSchema,
    ShortAnswerQuestionSchema,
    FillBlankQuestionSchema,
    MatchingQuestionSchema,
]);

export const GenerateQuizOutputSchema = z.object({
  title: z.string().describe('A suitable title for the generated quiz.'),
  questions: z.array(AnyQuestionSchema).describe('An array of generated quiz questions of the specified type(s).'),
});
export type GenerateQuizOutput = z.infer<typeof GenerateQuizOutputSchema>;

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
