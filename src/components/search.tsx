// The search palette's results (Ctrl+K / "/", from @paulbayfield/ui): a recipe by its title, a list,
// a category or tag, an action; and recipes found on the server by an ingredient ("poireaux").

import { useCallback, useMemo, type ReactNode } from "react";
import { BookOpen, ChefHat, Download, Heart, Plus, Tag, Utensils, normalize, type SearchLookup, type SearchResult, type SearchSource } from "@paulbayfield/ui";
import { api, type SearchHit } from "../lib/api";
import type { AppContextValue } from "../lib/app";
import { blankRecipe, counts } from "../lib/recipes";
import { useSettings } from "../lib/settings";
import type { AnyKey as StringKey } from "../lib/i18n";
import { RecipeImage } from "./recipe-bits";

export function useSearch({ recipes, navigate, openImport, openEditor }: AppContextValue): SearchSource {
  const { t } = useSettings();
  return useCallback<SearchSource>(
    (q, keep) => {
      const all = recipes ?? [];
      const out: SearchResult[] = [];
      const pages: [StringKey, ReactNode, () => void][] = [
        ["allRecipes", <BookOpen size={16} />, () => navigate({ name: "recipes" })],
        ["favorites", <Heart size={16} />, () => navigate({ name: "favorites" })],
        ["untried", <ChefHat size={16} />, () => navigate({ name: "untried" })],
        ["importRecipe", <Download size={16} />, () => openImport()],
        ["newRecipe", <Plus size={16} />, () => openEditor({ initial: blankRecipe() })],
      ];
      for (const [label, icon, run] of pages) if (keep(t(label))) out.push({ key: `page:${label}`, section: t("pages"), title: t(label), icon, run });

      for (const r of all.filter((r) => keep(r.title)).slice(0, q ? 12 : 6)) {
        out.push({
          key: `recipe:${r.id}`,
          section: t("recipes"),
          title: r.title,
          extra: r.category,
          icon: <RecipeImage recipe={r} className="search-thumb" />,
          run: () => navigate({ name: "recipe", id: r.id }),
        });
      }
      if (q) {
        for (const [c, n] of counts(all, (r) => [r.category]).filter(([c]) => keep(c))) {
          out.push({ key: `cat:${c}`, section: t("categories"), title: c, extra: t("recipeCount", { n }), icon: <Utensils size={16} />, run: () => navigate({ name: "recipes" }, { category: c }) });
        }
        for (const [tag, n] of counts(all, (r) => r.tags).filter(([tag]) => keep(tag)).slice(0, 8)) {
          out.push({ key: `tag:${tag}`, section: t("tags"), title: `#${tag}`, extra: t("recipeCount", { n }), icon: <Tag size={16} />, run: () => navigate({ name: "recipes" }, { tag }) });
        }
      }
      return out;
    },
    [recipes, navigate, openImport, openEditor, t],
  );
}

/** Ingredients, notes and descriptions are searched on the server: the recipes whose title didn't already match. */
export function useRecipeLookup({ recipes, navigate }: AppContextValue): SearchLookup {
  const { t } = useSettings();
  const byId = useMemo(() => new Map((recipes ?? []).map((r) => [r.id, r])), [recipes]);
  return useCallback<SearchLookup>(
    async (raw) => {
      const text = raw.trim();
      if (normalize(text).length < 2) return [];
      const q = normalize(text);
      const hits = await api<SearchHit[]>(`/app/recipes/search?q=${encodeURIComponent(text)}`);
      return hits
        .filter((h) => !normalize(h.title).includes(q))
        .slice(0, 10)
        .map((h) => {
          const r = byId.get(h.id);
          return {
            key: `hit:${h.id}`,
            section: t("recipes"),
            title: h.title,
            extra: h.match ?? undefined,
            icon: r ? <RecipeImage recipe={r} className="search-thumb" /> : <BookOpen size={16} />,
            run: () => navigate({ name: "recipe", id: h.id }),
          };
        });
    },
    [byId, navigate, t],
  );
}
