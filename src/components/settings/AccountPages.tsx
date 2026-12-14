// Cooking's rows in the shared Preferences page, and its Data page (the bookmarklet, the calendar feed, exports).

import { useEffect, useRef } from "react";
import { BookOpen, Download, PageHeader, Row, Select, Switch } from "@paulbayfield/ui";
import { useApp } from "../../lib/app";
import { useSettings } from "../../lib/settings";
import { CalendarFeed } from "./CalendarFeed";

/** On Preferences: how recipes are listed, and the kitchen helpers. */
export function CookingPreferences() {
  const { t, settings, update } = useSettings();
  return (
    <>
      <section className="settings-rows">
        <Row label={t("view")}>
          <Select
            label={t("view")}
            value={settings.view}
            onChange={(view) => update({ view })}
            options={[
              ["grid", t("viewGrid")],
              ["list", t("viewList")],
            ]}
          />
        </Row>
      </section>
      <section className="settings-rows">
        <h3>{t("inTheKitchen")}</h3>
        <Row label={t("keepAwake")} hint={t("keepAwakeHint")}>
          <Switch checked={settings.keepAwake} onChange={(keepAwake) => update({ keepAwake })} label={t("keepAwake")} />
        </Row>
        <Row label={t("checklists")} hint={t("checklistsHint")}>
          <Switch checked={settings.checklists} onChange={(checklists) => update({ checklists })} label={t("checklists")} />
        </Row>
      </section>
    </>
  );
}

// --- Data ---

/**
 * Runs on the page you're reading, in your own browser (signed in to Instagram if you are), and
 * opens Cooking with its address. It also sends along the page's recipe data (for sites that turn
 * the server away), or text: what you selected, or on Instagram, TikTok and Facebook the caption it
 * finds on the page (those sites don't show it to the server).
 * The text travels in the fragment (#text=…), which browsers never send to a server.
 */
function bookmarkletCode(origin: string): string {
  return `(function(){
var s=String(getSelection()||"").trim(),t=s,h=location.hostname;
if(!t&&/instagram|tiktok|facebook/.test(h)){
var pick=function(q){return [].slice.call(document.querySelectorAll(q)).map(function(e){return (e.innerText||"").trim()}).filter(function(x){return x.length>40&&x.length<8000}).sort(function(a,b){return b.length-a.length})[0]};
t=pick("h1")||pick("[data-e2e=browse-video-desc],[data-e2e=video-desc]")||pick("span[dir=auto]")||((document.querySelector("meta[property='og:description']")||{}).content||"");
}
var ld=[].slice.call(document.querySelectorAll("script[type='application/ld+json']")).map(function(e){return e.textContent||""}).filter(function(x){return /Recipe/.test(x)})[0]||"";
if(ld.length>60000)ld="";
location.href=${JSON.stringify(`${origin}/?import=`)}+encodeURIComponent(location.href)+(ld&&!s?"#ld="+encodeURIComponent(ld):t?"#text="+encodeURIComponent(t.slice(0,8000)):"");
})()`.replace(/\n/g, "");
}

export function DataPage() {
  const { t } = useSettings();
  const { recipes, me } = useApp();
  const mine = (recipes ?? []).filter((r) => r.userId === me.id).length;
  const bookmarklet = useRef<HTMLAnchorElement>(null);
  // React refuses javascript: links in JSX; the bookmarklet is set on the element directly.
  useEffect(() => {
    bookmarklet.current?.setAttribute("href", `javascript:${encodeURIComponent(bookmarkletCode(location.origin))}`);
  }, []);

  return (
    <>
      <PageHeader title={t("data")} hint={t("dataHint")} />
      <section className="settings-rows">
        <h3>{t("importFromSites")}</h3>
        <Row label={t("bookmarklet")} hint={t("bookmarkletHint")}>
          <a ref={bookmarklet} className="text-button bookmarklet" onClick={(e) => e.preventDefault()} draggable>
            <BookOpen size={14} />
            {t("bookmarkletName")}
          </a>
        </Row>
        <Row label={t("pasteToImport")} hint={t("pasteToImportHint")} />
      </section>
      <CalendarFeed />
      <section className="settings-rows">
        <h3>{t("export")}</h3>
        <Row label={t("exportAll")} hint={t("exportHint", { n: recipes?.length ?? 0 })}>
          <a className="text-button" href="/api/app/export" download>
            <Download size={14} />
            JSON
          </a>
        </Row>
        <Row label={t("exportMine")} hint={t("exportHint", { n: mine })}>
          <a className="text-button" href="/api/app/export?mine=1" download>
            <Download size={14} />
            JSON
          </a>
        </Row>
      </section>
    </>
  );
}
