'use server';

/**
 * @fileOverview An AI agent that checks for missing ingredients in a recipe.
 *
 * - checkMissingIngredients - A function that checks if a recipe requires any ingredients not initially provided by the user.
 * - CheckMissingIngredientsInput - The input type for the checkMissingIngredients function.
 * - CheckMissingIngredientsOutput - The return type for the checkMissingIngredients function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CheckMissingIngredientsInputSchema = z.object({
  recipe: z.string().describe('The recipe to check.'),
  providedIngredients: z.array(z.string()).describe('The ingredients provided by the user.'),
});
export type CheckMissingIngredientsInput = z.infer<typeof CheckMissingIngredientsInputSchema>;

const CheckMissingIngredientsOutputSchema = z.object({
  missingIngredients: z.array(z.string()).describe('The ingredients required by the recipe but not provided by the user.'),
  onlyProvidedIngredients: z.array(z.string()).describe('The ingredients from the recipe that the user initially provided.'),
  requiresMissingIngredients: z.boolean().describe('Whether the recipe requires ingredients not provided by the user.'),
});
export type CheckMissingIngredientsOutput = z.infer<typeof CheckMissingIngredientsOutputSchema>;

export async function checkMissingIngredients(input: CheckMissingIngredientsInput): Promise<CheckMissingIngredientsOutput> {
  return checkMissingIngredientsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'checkMissingIngredientsPrompt',
  input: {schema: CheckMissingIngredientsInputSchema},
  output: {schema: CheckMissingIngredientsOutputSchema},
  prompt: `You are a helpful assistant that analyzes recipes and determines if they require ingredients not initially provided by the user.

  Recipe: {{{recipe}}}
  Provided Ingredients: {{#each providedIngredients}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

  Analyze the recipe and identify any ingredients that are required but not included in the list of provided ingredients. Also, identify the ingredients from the recipe that the user initially provided. Determine whether the recipe requires any ingredients not provided by the user.

  If there are missing ingredients, list them in the "missingIngredients" field. List the ingredients from the recipe that the user initially provided in the "onlyProvidedIngredients" field. Set the "requiresMissingIngredients" field to true.

  If there are no missing ingredients, set the "missingIngredients" field to an empty array. List the ingredients from the recipe that the user initially provided in the "onlyProvidedIngredients" field. Set the "requiresMissingIngredients" field to false.

  Make sure not to suggest new ingredients to use and only evaluate based on the provided ones.

  Ensure that the output is an object conforming to the following schema:
  ${JSON.stringify(CheckMissingIngredientsOutputSchema.describe(''))}`,
});

const checkMissingIngredientsFlow = ai.defineFlow(
  {
    name: 'checkMissingIngredientsFlow',
    inputSchema: CheckMissingIngredientsInputSchema,
    outputSchema: CheckMissingIngredientsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
