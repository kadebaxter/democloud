import type { GenerateRecipesOutput } from '@/ai/flows/generate-recipes-from-ingredients';
import RecipeCard from './recipe-card';
import RecipeCardSkeleton from './recipe-card-skeleton';
import { UtensilsCrossed, Salad } from 'lucide-react';

type RecipeListProps = {
  recipes: GenerateRecipesOutput['recipes'];
  isLoading: boolean;
  hasSearched: boolean;
};

export default function RecipeList({ recipes, isLoading, hasSearched }: RecipeListProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        {[...Array(2)].map((_, i) => (
          <RecipeCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!hasSearched) {
    return (
      <div className="text-center py-16 px-4 border-2 border-dashed border-accent/50 rounded-lg bg-card/50">
        <Salad className="mx-auto h-16 w-16 text-accent" strokeWidth={1.5} />
        <h3 className="mt-4 text-xl font-semibold text-primary/80">Recipes will appear here</h3>
        <p className="mt-1 text-muted-foreground">
          Enter some ingredients to get started.
        </p>
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <div className="text-center py-16 px-4 border-2 border-dashed border-accent/50 rounded-lg bg-card/50">
        <UtensilsCrossed className="mx-auto h-16 w-16 text-accent" strokeWidth={1.5} />
        <h3 className="mt-4 text-xl font-semibold text-primary/80">No recipes found</h3>
        <p className="mt-1 text-muted-foreground">
          Try adding more ingredients or being more specific.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold font-headline text-primary">Your Recipe Suggestions</h2>
      {recipes.map((recipe, index) => (
        <RecipeCard key={index} recipe={recipe} />
      ))}
    </div>
  );
}
