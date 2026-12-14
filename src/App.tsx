import { useEffect, useState } from "react";
import { AppShell, Download, Plus, SignIn, ToastProvider, invalidate, useApi, useAuth, type ShellUser } from "@paulbayfield/ui";
import type { Me, RecipeSummary, ServerInfo, SharedItem } from "./lib/api";
import { AppContext, type AppContextValue, type EditorState } from "./lib/app";
import { blankRecipe } from "./lib/recipes";
import { useRouter } from "./lib/router";
import { SettingsProvider, useSettings } from "./lib/settings";
import { CookingSidebar } from "./components/Sidebar";
import { RecipesPage } from "./components/RecipesPage";
import { RecipePage } from "./components/RecipePage";
import { RecipePanel } from "./components/RecipePanel";
import { ImportDialog } from "./components/ImportDialog";
import { SharedPage } from "./components/SharedPage";
import { PublicRecipePage } from "./components/PublicRecipePage";
import { useRecipeLookup, useSearch } from "./components/search";
import { useSettingsPages, useShortcuts } from "./components/settings/pages";

export default function App() {
  return (
    <SettingsProvider>
      <ToastProvider>
        <Root />
      </ToastProvider>
    </SettingsProvider>
  );
}

function Root() {
  // A public link (/s/<token>) shows the recipe to anyone, signed in or not.
  const publicToken = /^\/s\/([A-Za-z0-9_-]+)\/?$/.exec(location.pathname)?.[1];
  if (publicToken) return <PublicRecipePage token={publicToken} />;
  return <SignedInRoot />;
}

function SignedInRoot() {
  const { t } = useSettings();
  const router = useRouter();
  const { me, setMe, reload, signOut, signinError } = useAuth<Me & ShellUser>();
  if (me === undefined) return <div className="splash" />;
  if (me === null) return <SignIn appName={t("appName")} tagline={t("signInTagline")} error={signinError} onSignedIn={reload} />;
  return <Shell me={me} setMe={setMe} router={router} signOut={signOut} />;
}

const isUrl = (s: string) => /^https?:\/\/\S+\.\S+$/i.test(s.trim());

function Shell({ me, setMe, router, signOut }: { me: Me; setMe: (me: Me) => void; router: ReturnType<typeof useRouter>; signOut: () => void }) {
  const { t } = useSettings();
  // The bookmarklet (Settings → Data) opens the app with ?import=<the page you were on>, and the
  // caption it read there in the fragment (#text=…), which never reaches the server logs.
  const [importing, setImporting] = useState<{ url: string; text?: string; ld?: string } | null>(() => {
    const url = new URLSearchParams(location.search).get("import");
    const hash = new URLSearchParams(location.hash.slice(1));
    const text = hash.get("text") ?? undefined;
    const ld = hash.get("ld") ?? undefined;
    return url || text ? { url: url ?? "", text, ld } : null;
  });
  const [editor, setEditor] = useState<EditorState | null>(null);
  const server = useApi<ServerInfo>("/app/server").data;
  const recipesReq = useApi<RecipeSummary[]>("/app/recipes", true);
  const sharedReq = useApi<SharedItem[]>("/app/shared", true);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.has("import") || location.hash) router.setQuery({ import: undefined }, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const r = router.route;
  const value: AppContextValue = {
    me,
    setMe,
    server,
    route: r,
    query: router.query,
    navigate: router.navigate,
    setQuery: router.setQuery,
    recipes: recipesReq.data,
    reloadRecipes: () => {
      invalidate("/app/recipes");
      recipesReq.reload();
      window.dispatchEvent(new Event("cooking:changed"));
    },
    shared: sharedReq.data,
    reloadShared: () => {
      invalidate("/app/shared");
      sharedReq.reload();
    },
    openImport: (url, text) => setImporting({ url: url ?? "", text }),
    editor,
    openEditor: setEditor,
    closeEditor: () => setEditor(null),
  };

  // Paste a recipe's address anywhere (outside a field) to import it.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest?.("input, textarea, [contenteditable]") || document.querySelector(".dialog-backdrop")) return;
      const text = e.clipboardData?.getData("text") ?? "";
      if (isUrl(text)) {
        e.preventDefault();
        setImporting({ url: text.trim() });
      } else if (text.trim().split("\n").length >= 3) {
        // A copied caption or recipe text.
        e.preventDefault();
        setImporting({ url: "", text: text.trim() });
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  const canImport = server?.importEnabled !== false;
  const shortcuts = useShortcuts({
    import: canImport && !importing ? () => setImporting({ url: "" }) : undefined,
    add: () => setEditor({ initial: blankRecipe() }),
  });
  const settingsPages = useSettingsPages(value, shortcuts);
  const search = useSearch(value);
  const lookup = useRecipeLookup(value);

  return (
    <AppContext.Provider value={value}>
      <AppShell
        user={me}
        signOut={signOut}
        version={server?.version && server.version !== "dev" ? server.version : __APP_VERSION__}
        // Each page names itself (a recipe's breadcrumb…) with ToolbarExtras.
        title={null}
        actions={
          canImport && (
            <button className="primary-button" title={`${t("importRecipe")} (I)`} onClick={() => setImporting({ url: "" })}>
              <Download size={15} />
              <span className="hide-mobile">{t("import")}</span>
            </button>
          )
        }
        sidebarTop={
          <button className="icon-button" title={`${t("newRecipe")} (N)`} aria-label={t("newRecipe")} onClick={() => setEditor({ initial: blankRecipe() })}>
            <Plus />
          </button>
        }
        sidebar={<CookingSidebar />}
        panel={<RecipePanel />}
        panelFocus={!!editor}
        onPanelDismiss={() => setEditor(null)}
        search={search}
        searchLookup={lookup}
        searchPlaceholder={t("searchPlaceholder")}
        settings={settingsPages}
        shortcuts={shortcuts}
        onEscape={() => {
          // Esc on a recipe goes back to the list (the editor in the panel is the shell's).
          if (r.name === "recipe" && !editor && !document.activeElement?.closest("input, textarea, select, [contenteditable]")) {
            router.navigate({ name: "recipes" });
            return true;
          }
          return false;
        }}
        location={r}
      >
        {r.name === "recipe" ? <RecipePage key={r.id} id={r.id} /> : r.name === "shared" ? <SharedPage /> : <RecipesPage list={r.name} />}
        {importing && <ImportDialog initialUrl={importing.url} initialText={importing.text} initialLd={importing.ld} onClose={() => setImporting(null)} />}
      </AppShell>
    </AppContext.Provider>
  );
}

