// Cooking's formats, added to the shared ones (@paulbayfield/ui): cooking times and full dates.

import type { Formats, Lang } from "@paulbayfield/ui";

export function cookingFormats(lang: Lang, shared: Formats) {
  void lang;
  const mediumDateTime = new Intl.DateTimeFormat(shared.locale, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

  return {
    /** "45 min", "1 h 30", "2 h". */
    minutes(m: number): string {
      if (m < 60) return `${m} min`;
      const h = Math.floor(m / 60);
      const rest = m % 60;
      return rest ? `${h} h ${String(rest).padStart(2, "0")}` : `${h} h`;
    },
    mediumDateTime: (t: string | Date) => mediumDateTime.format(new Date(t)),
  };
}
