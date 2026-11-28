import type { Locale } from "@/shared/config";
import { t } from "@/shared/lib/i18n";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";

import type { ParsedFilters } from "../model/search-params";

interface Option {
  value: string;
  label: string;
}

interface EventFiltersProps {
  locale: Locale;
  values: ParsedFilters;
  categories: readonly Option[];
  cities: readonly string[];
}

const selectClass =
  "h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:outline-2 focus-visible:outline-ring";

/** A plain GET form: filters live in the URL, it works without JavaScript, and links are shareable. */
export function EventFilters({
  locale,
  values,
  categories,
  cities,
}: EventFiltersProps) {
  return (
    <search>
      <form
        method="get"
        action={`/${locale}/events`}
        className="flex flex-wrap items-end gap-3"
      >
        <label className="flex min-w-48 flex-1 flex-col gap-1 text-sm">
          <span className="sr-only">{t(locale, "events.search")}</span>
          <Input
            type="search"
            name="q"
            defaultValue={values.q ?? ""}
            placeholder={t(locale, "events.search")}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="sr-only">{t(locale, "events.allCategories")}</span>
          <select
            name="category"
            defaultValue={values.category ?? ""}
            className={selectClass}
          >
            <option value="">{t(locale, "events.allCategories")}</option>
            {categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="sr-only">{t(locale, "events.allCities")}</span>
          <select
            name="city"
            defaultValue={values.city ?? ""}
            className={selectClass}
          >
            <option value="">{t(locale, "events.allCities")}</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </label>
        <label className="flex h-9 cursor-pointer items-center gap-2.5 text-sm">
          <input
            type="checkbox"
            name="free"
            value="1"
            defaultChecked={values.free === true}
            className="checkbox"
          />
          {t(locale, "events.freeOnly")}
        </label>
        <Button type="submit">{t(locale, "events.apply")}</Button>
        <Button asChild variant="ghost">
          <a href={`/${locale}/events`}>{t(locale, "events.reset")}</a>
        </Button>
      </form>
    </search>
  );
}
