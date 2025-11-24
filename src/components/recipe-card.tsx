import type { GenerateRecipesOutput } from '@/ai/flows/generate-recipes-from-ingredients';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, ShoppingCart } from "lucide-react";

type Recipe = GenerateRecipesOutput['recipes'][0];

type RecipeCardProps = {
  recipe: Recipe;
};

export default function RecipeCard({ recipe }: RecipeCardProps) {
  const hasMissingIngredients = recipe.missingIngredients && recipe.missingIngredients.length > 0;
  
  const missingIngredientsSet = new Set(recipe.missingIngredients || []);
  const allIngredients = recipe.ingredients || [];

  return (
    <Card className="overflow-hidden shadow-lg transition-shadow hover:shadow-xl border-accent/30">
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <CardTitle className="text-2xl font-headline text-primary">{recipe.title}</CardTitle>
          {hasMissingIngredients && (
            <Badge variant="destructive" className="flex-shrink-0">
              <ShoppingCart className="mr-1.5 h-3.5 w-3.5" />
              Extra ingredients needed
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible defaultValue="item-1">
          <AccordionItem value="item-1">
            <AccordionTrigger className="text-lg font-semibold hover:no-underline">Ingredients</AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-3 pt-2">
                {allIngredients.map((ingredient, index) => (
                  <li key={index} className="flex items-start gap-3">
                    {missingIngredientsSet.has(ingredient) ? (
                      <AlertCircle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                    ) : (
                      <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    )}
                    <span className={`flex-grow ${missingIngredientsSet.has(ingredient) ? 'text-destructive' : ''}`}>
                      {ingredient}
                    </span>
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2" className="border-b-0">
            <AccordionTrigger className="text-lg font-semibold hover:no-underline">Instructions</AccordionTrigger>
            <AccordionContent className="pt-2">
              <div className="whitespace-pre-line text-base leading-relaxed">
                {recipe.instructions}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
