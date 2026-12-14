// Talking to the Cooking server (same origin; Vite proxies /api in development).

export { api, ApiError } from "@paulbayfield/ui";

// --- Types (mirroring the server) ---

export interface Me {
  id: string;
  name: string;
  email: string | null;
  isAdmin: boolean;
  ssoLinked: boolean;
  createdAt: string;
}

export interface ServerInfo {
  oidc: { name: string } | null;
  version: string;
  importEnabled: boolean;
  /** Basket, the household shopping list (BASKET_URL), if set. */
  basketUrl: string | null;
}

export type SourceKind = "web" | "instagram" | "tiktok" | "youtube" | "facebook" | "pinterest" | "other";

/** Where a recipe comes from: a page, a video, a book (no address). */
export interface Source {
  url: string | null;
  name: string;
  kind: SourceKind;
}

/** The fields a recipe is written with (the form, an import, the API). */
export interface RecipeFields {
  title: string;
  description: string;
  category: string;
  cuisine: string;
  tags: string[];
  servings: number | null;
  servingsLabel: string;
  prepMinutes: number | null;
  cookMinutes: number | null;
  totalMinutes: number | null;
  ingredients: string[];
  steps: string[];
  notes: string;
  sources: Source[];
  author: string;
  /** What it needs: keys such as "oven" (see lib/equipment.ts). */
  equipment: string[];
  /** The diets it suits: keys such as "vegetarian" (see lib/diets.ts). */
  diets: string[];
}

/** One row of GET /app/recipes. */
export interface RecipeSummary {
  id: string;
  userId: string | null;
  title: string;
  description: string;
  category: string;
  cuisine: string;
  tags: string[];
  equipment: string[];
  diets: string[];
  servings: number | null;
  prepMinutes: number | null;
  cookMinutes: number | null;
  totalMinutes: number | null;
  sources: Source[];
  hasImage: boolean;
  imageVersion: number;
  ingredientCount: number;
  favorite: boolean;
  /** In your "À faire". */
  todo: boolean;
  /** How many people have it in their "À faire". */
  wantedCount: number;
  myRating: number | null;
  rating: number | null;
  lastCookedAt: string | null;
  cookedCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Recipe extends RecipeFields {
  id: string;
  userId: string | null;
  hasImage: boolean;
  imageVersion: number;
  favorite: boolean;
  /** In your "À faire". */
  todo: boolean;
  /** Who has it in their "À faire", first one first. */
  wantedBy: string[];
  myRating: number | null;
  rating: number | null;
  ratingCount: number;
  /** How many people marked it as cooked (each person once). */
  cookedCount: number;
  /** Their names, first one first. */
  cookedBy: string[];
  /** When you marked it as cooked; null: you haven't. */
  lastCookedAt: string | null;
  addedBy: string | null;
  /** Its plans from today on (the calendar). */
  plans: RecipePlan[];
  canEdit: boolean;
  /** The public link's token (/s/<token>), when it's on. */
  shareToken: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Someone in the household, to send a recipe to. */
export interface Person {
  id: string;
  name: string;
}

/** A recipe someone sent you (GET /app/shared). */
export interface SharedItem {
  id: string;
  recipeId: string;
  title: string;
  hasImage: boolean;
  imageVersion: number;
  category: string;
  totalMinutes: number | null;
  fromName: string | null;
  note: string;
  createdAt: string;
  seenAt: string | null;
}

/** A recipe as its public link shows it (GET /public/recipes/:token). */
export interface PublicRecipe extends RecipeFields {
  hasImage: boolean;
  imageVersion: number;
  updatedAt: string;
}

export interface ImportResult {
  draft: RecipeFields & { imageUrl: string | null };
  /** Ingredients or steps are missing: worth a look before saving. */
  partial: boolean;
  /** The same address is already in the cookbook. */
  existingId: string | null;
}

export interface SearchHit {
  id: string;
  title: string;
  /** The ingredient line that matched, if any. */
  match: string | null;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string | null;
  isAdmin: boolean;
  ssoLinked: boolean;
  createdAt: string;
  lastSeenAt: string | null;
  recipes: number;
}

export const imageSrc = (r: { id: string; imageVersion: number }) => `/api/app/recipes/${r.id}/image?v=${r.imageVersion}`;

/** One of your planned recipes (GET /app/plans). Plans are private: only yours. */
export interface Plan {
  id: string;
  recipeId: string;
  /** "2026-11-26" */
  day: string;
  /** "breakfast", "lunch", "snack", "dinner" or "" (any time). */
  meal: string;
  note: string;
  title: string;
  hasImage: boolean;
  imageVersion: number;
  totalMinutes: number | null;
  category: string;
}

/** One of your upcoming plans of a recipe (on its page). Plans are private. */
export interface RecipePlan {
  id: string;
  day: string;
  meal: string;
  note: string;
}
