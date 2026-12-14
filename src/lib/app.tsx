// What every page of the signed-in app can reach: the user, navigation, the cookbook, the editor.
// The shell (sidebar, panel, search, settings) is @paulbayfield/ui's useShell().

import { createContext, useContext } from "react";
import type { Me, RecipeFields, RecipeSummary, ServerInfo, SharedItem } from "./api";
import type { Route } from "./router";

/** What the editor in the side panel is working on. */
export interface EditorState {
  /** Editing this recipe; absent: a new one. */
  id?: string;
  initial: RecipeFields;
  /** An imported photo to copy on save. */
  imageUrl?: string | null;
  /** The recipe's current photo (when editing). */
  currentImage?: string | null;
}

export interface AppContextValue {
  me: Me;
  setMe: (me: Me) => void;
  server: ServerInfo | undefined;
  route: Route;
  query: Record<string, string>;
  navigate: (route: Route, query?: Record<string, string>) => void;
  setQuery: (patch: Record<string, string | undefined>, replace?: boolean) => void;
  /** The whole cookbook, newest first. */
  recipes: RecipeSummary[] | undefined;
  reloadRecipes: () => void;
  /** What others sent you ("Shared with me"), newest first. */
  shared: SharedItem[] | undefined;
  reloadShared: () => void;
  openImport: (url?: string, text?: string) => void;
  editor: EditorState | null;
  openEditor: (state: EditorState) => void;
  closeEditor: () => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const v = useContext(AppContext);
  if (!v) throw new Error("useApp outside the app");
  return v;
}
