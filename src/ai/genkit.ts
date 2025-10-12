import { genkit } from 'genkit';
import 'dotenv/config';

export const ai = genkit({
  model: 'huggingface/microsoft/phi-3-mini-4k-instruct',
});

