import { config } from 'dotenv';
config();

import '@/ai/flows/check-missing-ingredients.ts';
import '@/ai/flows/generate-recipes-from-ingredients.ts';