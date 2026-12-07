// "Shopping list": pick the ingredients you need to buy (scaled to the servings chosen) and send
// them to Basket, the household shopping list (BASKET_URL on the server).
//
// Basket is opened at <BASKET_URL>/#import=<base64url JSON>: the fragment never reaches a server,
// and the two apps need no shared account or API. Basket shows the items again, with their aisle,
// before adding them.
//
// It always opens in the tab named "basket": when Basket is already open there, that tab gets the
// ingredients and comes forward, rather than a new tab each time.

import { useMemo, useState } from "react";
import { useSettings } from "../lib/settings";
import { headingText, isHeading, scaleIngredient } from "../lib/recipes";
import { Dialog, useToast } from "./common";
import { Copy, Minus, Plus } from "./icons";

/** UTF-8 JSON as base64url (safe in a URL fragment). */
function encode(data: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function ShoppingDialog({
  basketUrl,
  title,
  url,
  ingredients,
  servings: initialServings,
  baseServings,
  onClose,
}: {
  /** BASKET_URL; without it, the list can only be copied. */
  basketUrl: string | null;
  title: string;
  /** The recipe's page, for Basket to link back. */
  url: string;
  ingredients: string[];
  /** The servings chosen on the page; the recipe's own when it has some. */
  servings: number | null;
  baseServings: number | null;
  onClose: () => void;
}) {
  const { t, f } = useSettings();
  const toast = useToast();
  const [servings, setServings] = useState(initialServings);
  const factor = baseServings && servings ? servings / baseServings : 1;
  const [selected, setSelected] = useState<Set<number>>(() => new Set(ingredients.flatMap((l, i) => (isHeading(l) ? [] : [i]))));
  const lines = useMemo(
    () =>
      ingredients.map((line) => {
        if (isHeading(line)) return line;
        const { quantity, rest } = scaleIngredient(line, factor, f.locale);
        return quantity ? `${quantity}${rest}` : rest;
      }),
    [ingredients, factor, f.locale],
  );
  const count = ingredients.filter((l) => !isHeading(l)).length;
  // Headings go along only when something under them does (Basket shows them, never adds them).
  const chosen = lines.filter((l, i) => {
    if (!isHeading(l)) return selected.has(i);
    for (let j = i + 1; j < lines.length && !isHeading(lines[j]); j++) if (selected.has(j)) return true;
    return false;
  });
  const items = chosen.filter((l) => !isHeading(l));

  const toggle = (i: number) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <Dialog title={t("shoppingList")} onClose={onClose} wide>
      <p className="dialog-text">{basketUrl ? t("shoppingListHint") : t("shoppingListCopyHint")}</p>
      <div className="shopping-head">
        {baseServings && servings && (
          <span className="servings">
            <button className="icon-button small" aria-label={t("fewer")} disabled={servings <= 1} onClick={() => setServings(servings - 1)}>
              <Minus size={14} />
            </button>
            <b className="tabular">{servings}</b>
            <button className="icon-button small" aria-label={t("more")} disabled={servings >= 100} onClick={() => setServings(servings + 1)}>
              <Plus size={14} />
            </button>
            <span className="muted small">{t("servings")}</span>
          </span>
        )}
        <span className="toolbar-spacer" />
        <span className="small muted">{t("selectedOf", { n: items.length, total: count })}</span>
        <button className="link-button small" onClick={() => setSelected(new Set(ingredients.flatMap((l, i) => (isHeading(l) ? [] : [i]))))}>
          {t("selectAll")}
        </button>
        <button className="link-button small" onClick={() => setSelected(new Set())}>
          {t("selectNone")}
        </button>
      </div>
      <ul className="ingredient-list shopping-list">
        {lines.map((line, i) =>
          isHeading(line) ? (
            <li key={i} className="list-heading">
              {headingText(line)}
            </li>
          ) : (
            <li key={i} className={`ingredient${selected.has(i) ? "" : " unselected"}`}>
              <label>
                <input type="checkbox" checked={selected.has(i)} onChange={() => toggle(i)} />
                <span className="ingredient-text">{line}</span>
              </label>
            </li>
          ),
        )}
      </ul>
      <div className="dialog-actions">
        <button
          className={basketUrl ? "text-button" : "primary-button"}
          style={{ marginRight: "auto" }}
          disabled={items.length === 0}
          title={t("copyListHint")}
          onClick={() => void navigator.clipboard.writeText(items.join("\n")).then(() => toast(t("copied")))}
        >
          <Copy size={14} />
          {t("copyList")}
        </button>
        <button className="text-button" onClick={onClose}>
          {t("cancel")}
        </button>
        {basketUrl && (
          <button
            className="primary-button"
            disabled={items.length === 0}
            onClick={() => {
              const data = encode({ v: 1, title, url, servings, lines: chosen });
              // A tab's name outlives going from Basket to Cooking in it: this one isn't Basket's.
              if (window.name === "basket") window.name = "";
              window.open(`${basketUrl}/#import=${data}`, "basket")?.focus();
              onClose();
            }}
          >
            {t("sendToBasket", { n: items.length })}
          </button>
        )}
      </div>
    </Dialog>
  );
}
