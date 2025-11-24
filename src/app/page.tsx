"use client";

import { useState, useEffect } from 'react';
import { streamFlow } from '@genkit-ai/next/client';
import { generateRecipes, type GenerateRecipesOutput } from '@/ai/flows/generate-recipes-from-ingredients';
import { useToast } from "@/hooks/use-toast";

import Header from '@/components/header';
import Footer from '@/components/footer';
import IngredientForm from '@/components/ingredient-form';
import RecipeList from '@/components/recipe-list';

export default function Home() {
  const { toast } = useToast();
  const [recipes, setRecipes] = useState<GenerateRecipesOutput['recipes']>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (error) {
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: error.message || "Failed to generate recipes. Please try again.",
      });
    }
  }, [error, toast]);

  const handleGetRecipes = async (ingredients: string) => {
    if (!ingredients.trim()) {
      toast({
        variant: "destructive",
        title: "No ingredients provided",
        description: "Please enter the ingredients you have.",
      });
      return;
    }

    setRecipes([]);
    setHasSearched(true);
    setLoading(true);
    setError(null);
    
    try {
      const stream = streamFlow(generateRecipes, { ingredients });
      for await (const chunk of stream) {
        if (chunk.recipes) {
          setRecipes(chunk.recipes);
        }
      }
    } catch (e: any) {
      setError(e);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          <section className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary mb-2">
              What's in your fridge?
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Enter your ingredients and let our chef cook up some delicious ideas for you.
            </p>
          </section>
          <IngredientForm onSubmit={handleGetRecipes} isLoading={loading} />
          <RecipeList recipes={recipes} isLoading={loading} hasSearched={hasSearched} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
