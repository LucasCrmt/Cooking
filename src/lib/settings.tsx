// Device preferences, kept in localStorage: the shared ones (theme, language, layout) from
// @paulbayfield/ui, plus Cooking's own (how recipes are listed, the kitchen helpers).

import { createSettings, type BaseSettings } from "@paulbayfield/ui";
import { strings, type StringKey } from "./i18n";
import { cookingFormats } from "./formats";

export type { Theme } from "@paulbayfield/ui";

export interface Settings extends BaseSettings {
  /** Recipe cards: photo grid, or a compact list. */
  view: "grid" | "list";
  /** Keep the screen on while a recipe is open (Wake Lock). */
  keepAwake: boolean;
  /** Tick ingredients and steps off while cooking. */
  checklists: boolean;
}

const store = createSettings<Settings, StringKey, ReturnType<typeof cookingFormats>>({
  app: "cooking",
  defaults: { panel: false, view: "grid", keepAwake: true, checklists: true },
  strings,
  formats: cookingFormats,
});

export const SettingsProvider = store.SettingsProvider;
export const useSettings = store.useSettings;
