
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
  title: z.string().optional().describe("An optional title for the quiz. If not provided, a suitable title will be generated."),
  content: z.string().describe('The text content to generate a quiz from (can be from pasted text or file upload).'),
  numQuestions: z.number().optional().default(5).describe('The number of questions to generate.'),
  quizType: z.union([z.array(QuizTypeSchema), QuizTypeSchema]).default(['Multiple Choice']).describe('The desired type or types of quiz questions.'),
  specifications: z.string().optional().describe('Specific instructions or focus for the quiz questions, e.g., "focus on calculations" or "test knowledge on the differences between planets".'),
});
export type GenerateQuizInput = z.infer<typeof GenerateQuizInputSchema>;

const MultipleChoiceQuestionSchema = z.object({
    type: z.literal('mcq').describe('The type of the question, which must be "mcq" for multiple choice.'),
    question: z.string().describe('The multiple-choice question.'),
    options: z.array(z.string()).describe('An array of 4 possible answers.'),
    answer: z.string().describe('The correct answer from the options.'),
});

const TrueFalseQuestionSchema = z.object({
    type: z.literal('true_false').describe('The type of the question, which must be "true_false" for true/false questions.'),
    question: z.string().describe('The statement for the true/false question.'),
    answer: z.boolean().describe('The correct answer (true or false).'),
});

const ShortAnswerQuestionSchema = z.object({
    type: z.literal('short_answer').describe('The type of the question, which must be "short_answer" for short answer questions.'),
    question: z.string().describe('The short answer question.'),
    answer: z.string().describe('A brief, correct answer.'),
});

const FillBlankQuestionSchema = z.object({
    type: z.literal('fill_blank').describe('The type of the question, which must be "fill_blank" for fill in the blank questions.'),
    question: z.string().describe('The sentence with a blank (represented by "____").'),
    answer: z.string().describe('The word or phrase that fills the blank.'),
});

const MatchingQuestionSchema = z.object({
    type: z.literal('matching').describe('The type of the question, which must be "matching" for matching questions.'),
    prompt: z.string().describe('The instruction for the matching question (e.g., "Match each term to its definition.").'),
    terms: z.array(z.string()),
    definitions: z.array(z.string()),
    answers: z.array(z.object({
        term: z.string().describe("A term from the list of terms."),
        definition: z.string().describe("The matching definition from the list of definitions."),
    })).describe('An array of objects, where each object correctly pairs a term with its definition.'),
});


export const AnyQuestionSchema = z.union([
    MultipleChoiceQuestionSchema,
    TrueFalseQuestionSchema,
    ShortAnswerQuestionSchema,
    FillBlankQuestionSchema,
    MatchingQuestionSchema,
]);
export type AnyQuestion = z.infer<typeof AnyQuestionSchema>;

export const GenerateQuizOutputSchema = z.object({
  title: z.string().describe('A suitable title for the generated quiz, based on the provided title or the content.'),
  questions: z.array(AnyQuestionSchema).describe('An array of generated quiz questions of the specified type(s).'),
});
export type GenerateQuizOutput = z.infer<typeof GenerateQuizOutputSchema>;
