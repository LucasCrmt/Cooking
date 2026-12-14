import { BookOpen, ChefHat, Heart, ListTodo, Share, Utensils } from "@paulbayfield/ui";
import { useMemo, type ReactNode } from "react";
import { useApp } from "../lib/app";
import { counts } from "../lib/recipes";
import type { ListName } from "../lib/router";
import { useSettings } from "../lib/settings";
import type { AnyKey as StringKey } from "../lib/i18n";

/** Cooking's rows in the shared sidebar: the lists, "Shared with me", then the categories. */
export function CookingSidebar() {
  const { t } = useSettings();
  const { route, query, navigate, recipes, shared } = useApp();
  const newShared = (shared ?? []).filter((s) => !s.seenAt).length;
  const all = recipes ?? [];
  const categories = useMemo(() => counts(all, (r) => [r.category]), [all]);
  const list = route.name === "recipe" || route.name === "shared" ? null : route.name;

  const nav: [ListName, StringKey, ReactNode, number][] = [
    ["recipes", "allRecipes", <BookOpen />, all.length],
    ["favorites", "favorites", <Heart />, all.filter((r) => r.favorite).length],
    ["todo", "todoList", <ListTodo />, all.filter((r) => r.todo).length],
    ["untried", "untried", <ChefHat />, all.filter((r) => !r.lastCookedAt).length],
  ];
  const filterActive = !!(query.category || query.tag);

  return (
    <>
      <nav className="sidebar-nav">
        {nav.map(([name, label, icon, n]) => (
          <button key={name} className={`sidebar-row${list === name && !filterActive ? " active" : ""}`} onClick={() => navigate({ name })}>
            {icon}
            <span className="row-label">{t(label)}</span>
            <span className="row-meta">{recipes ? n : ""}</span>
          </button>
        ))}
        <button className={`sidebar-row${route.name === "shared" ? " active" : ""}`} onClick={() => navigate({ name: "shared" })}>
          <Share />
          <span className="row-label">{t("sharedWithMe")}</span>
          {newShared > 0 ? <span className="row-badge">{newShared}</span> : <span className="row-meta">{shared?.length || ""}</span>}
        </button>
      </nav>

      {/* Only the categories scroll; the header and lists stay put. Tags are in the Filters panel. */}
      <div className="sidebar-scroll">
        {categories.length > 0 && (
          <div className="sidebar-group">
            <div className="sidebar-group-title">{t("categories")}</div>
            {categories.map(([c, n]) => (
              <button
                key={c}
                className={`sidebar-row${list && query.category === c ? " active" : ""}`}
                onClick={() => navigate({ name: list ?? "recipes" }, { category: c })}
                title={c}
              >
                <Utensils />
                <span className="row-label">{c}</span>
                <span className="row-meta">{n}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
