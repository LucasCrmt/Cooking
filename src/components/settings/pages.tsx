// Cooking's settings: the shared pages from @paulbayfield/ui with Cooking's rows in them, plus Data
// and Claude, and for admins Users. And Cooking's own shortcuts, listed with the shared ones.

import {
  AboutPage,
  Database,
  Info,
  Keyboard,
  PreferencesPage,
  ProfilePage,
  SecurityPage,
  ShortcutsPage,
  Shield,
  Sliders,
  Terminal,
  UserIcon,
  Users,
  type AppShortcut,
  type SettingsGroup,
} from "@paulbayfield/ui";
import type { AppContextValue } from "../../lib/app";
import { useSettings } from "../../lib/settings";
import { CookingPreferences, DataPage } from "./AccountPages";
import { UsersPage } from "./AdminPages";
import { ClaudePage } from "./ClaudePage";

export function useShortcuts(actions: { import?: () => void; add?: () => void }): AppShortcut[] {
  const { t } = useSettings();
  return [
    { keys: ["I"], label: t("scImport"), key: "i", run: actions.import, enabled: !!actions.import },
    { keys: ["N"], label: t("scNew"), key: "n", run: actions.add, enabled: !!actions.add },
    // On a recipe's page (RecipePage handles them, with C and T).
    { keys: ["E"], label: t("scEdit") },
    { keys: ["F"], label: t("scFavorite") },
    { keys: ["Ctrl", "Enter"], label: t("scSave") },
  ];
}

export function useSettingsPages({ me, server }: AppContextValue, shortcuts: AppShortcut[]): SettingsGroup[] {
  const { t } = useSettings();
  const provider = server?.oidc?.name;
  return [
    {
      label: t("settings"),
      items: [
        { id: "profile", label: t("profile"), icon: <UserIcon />, render: () => <ProfilePage provider={provider} /> },
        {
          id: "preferences",
          label: t("preferences"),
          icon: <Sliders />,
          render: () => (
            <PreferencesPage appName={t("appName")}>
              <CookingPreferences />
            </PreferencesPage>
          ),
        },
        { id: "security", label: t("security"), icon: <Shield />, render: () => <SecurityPage provider={provider} /> },
        { id: "data", label: t("data"), icon: <Database />, render: () => <DataPage /> },
        { id: "claude", label: t("claude"), icon: <Terminal />, render: () => <ClaudePage /> },
      ],
    },
    {
      label: t("appName"),
      items: [
        { id: "shortcuts", label: t("shortcuts"), icon: <Keyboard />, render: () => <ShortcutsPage shortcuts={shortcuts} panel /> },
        ...(me.isAdmin ? [{ id: "users", label: t("users"), icon: <Users />, render: () => <UsersPage /> }] : []),
        { id: "about", label: t("about"), icon: <Info />, render: () => <AboutPage appName={t("appName")} description={t("aboutText")} repo="LucasCrmt/cooking" /> },
      ],
    },
  ];
}
