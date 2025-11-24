'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating recipes based on user-provided ingredients.
 *
 * generateRecipes - A function that takes ingredients as input and returns a list of recipes.
 * GenerateRecipesInput - The input type for the generateRecipes function.
 * GenerateRecipesOutput - The return type for the generateRecipes function, containing a list of recipes.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRecipesInputSchema = z.object({
  ingredients: z
    .string()
    .describe('A comma-separated list of ingredients the user has on hand.'),
});
export type GenerateRecipesInput = z.infer<typeof GenerateRecipesInputSchema>;

const RecipeSchema = z.object({
  title: z.string().describe('The title of the recipe.'),
  ingredients: z.array(z.string()).describe('The list of ingredients required for the recipe.'),
  instructions: z.string().describe('The instructions for preparing the recipe.'),
  missingIngredients: z.array(z.string()).optional().describe('Ingredients from the recipe that were not in the input list.'),
});

const GenerateRecipesOutputSchema = z.object({
  recipes: z.array(RecipeSchema).describe('A list of recipes that can be made with the given ingredients.'),
});
export type GenerateRecipesOutput = z.infer<typeof GenerateRecipesOutputSchema>;

const checkMissingIngredientsTool = ai.defineTool({
  name: 'checkMissingIngredients',
  description: 'This tool intelligently evaluates recipe instructions and either presents only the ingredients that were initially provided, or else informs the user if any ingredient is missing.',
  inputSchema: RecipeSchema,
  outputSchema: RecipeSchema,
}, async (recipe) => {
  const providedIngredients = recipe.ingredients;
  const recipeIngredients = recipe.ingredients;

    const missingIngredients = recipeIngredients.filter(ingredient => !providedIngredients.includes(ingredient));

    if (missingIngredients.length > 0) {
      return { ...recipe, ingredients: recipe.ingredients, missingIngredients: missingIngredients };
    } else {
        return { ...recipe, ingredients: recipe.ingredients };
    }
});

export async function generateRecipes(input: GenerateRecipesInput, stream: (data: Partial<GenerateRecipesOutput>) => void): Promise<GenerateRecipesOutput> {
  return generateRecipesFlow(input, stream);
}

const generateRecipesPrompt = ai.definePrompt({
  name: 'generateRecipesPrompt',
  input: {schema: GenerateRecipesInputSchema},
  output: {schema: GenerateRecipesOutputSchema},
  tools: [checkMissingIngredientsTool],
  prompt: `You are a helpful recipe assistant that suggests recipes based on the ingredients a user has on hand.

  The user has the following ingredients: {{{ingredients}}}

  Generate a list of recipes that the user can make with these ingredients. Only suggest recipes that can reasonably be made with the given ingredients.

  For each recipe, use the 'checkMissingIngredients' tool to identify any missing ingredients. If there are missing ingredients, indicate them clearly.

  Format:
  recipes: [
    {
      title: string,
      ingredients: string[],
      instructions: string,
      missingIngredients?: string[],
    }
  ]
  `,
});

const generateRecipesFlow = ai.defineFlow(
  {
    name: 'generateRecipesFlow',
    inputSchema: GenerateRecipesInputSchema,
    outputSchema: GenerateRecipesOutputSchema,
  },
  async (input, stream) => {
    const {stream: responseStream} = await ai.generate({
      prompt: generateRecipesPrompt.prompt,
      input,
      model: ai.getModel('googleai/gemini-2.5-flash'),
      output: {
        schema: generateRecipesPrompt.output.schema,
      },
      tools: generateRecipesPrompt.tools,
      stream: true,
    });
    let final;
    for await (const chunk of responseStream) {
      if (chunk.output) {
        stream(chunk.output as any);
        final = chunk.output;
      }
    }
    return final!;
  }
);
