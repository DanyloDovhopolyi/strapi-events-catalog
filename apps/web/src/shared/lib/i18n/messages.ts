import type { Locale } from "@/shared/config";

const uk = {
  "site.title": "Каталог подій",
  "nav.events": "Події",
  "nav.venues": "Локації",
  "events.title": "Події",
  "events.empty": "Нічого не знайдено. Змініть фільтри.",
  "events.search": "Пошук за назвою",
  "events.allCategories": "Усі категорії",
  "events.allCities": "Усі міста",
  "events.freeOnly": "Лише безкоштовні",
  "events.apply": "Показати",
  "events.reset": "Скинути",
  "events.free": "Безкоштовно",
  "events.tickets": "Купити квиток",
  "events.venue": "Локація",
  "events.back": "Усі події",
  "events.prev": "Назад",
  "events.next": "Далі",
  "venues.title": "Локації",
  "venues.upcoming": "Найближчі події",
  "venues.capacity": "Місткість",
  "venues.noEvents": "Поки немає запланованих подій.",
  "error.title": "Щось пішло не так",
  "error.cms": "Не вдалося завантажити дані. Спробуйте пізніше.",
  "error.retry": "Спробувати ще раз",
  "notFound.title": "Сторінку не знайдено",
  "preview.on": "Режим перегляду чернеток",
  "preview.exit": "Вийти",
} as const;

export type MessageKey = keyof typeof uk;

const en: Record<MessageKey, string> = {
  "site.title": "Events Catalog",
  "nav.events": "Events",
  "nav.venues": "Venues",
  "events.title": "Events",
  "events.empty": "Nothing found. Change the filters.",
  "events.search": "Search by title",
  "events.allCategories": "All categories",
  "events.allCities": "All cities",
  "events.freeOnly": "Free only",
  "events.apply": "Apply",
  "events.reset": "Reset",
  "events.free": "Free",
  "events.tickets": "Buy tickets",
  "events.venue": "Venue",
  "events.back": "All events",
  "events.prev": "Previous",
  "events.next": "Next",
  "venues.title": "Venues",
  "venues.upcoming": "Upcoming events",
  "venues.capacity": "Capacity",
  "venues.noEvents": "No upcoming events yet.",
  "error.title": "Something went wrong",
  "error.cms": "Could not load data. Please try again later.",
  "error.retry": "Try again",
  "notFound.title": "Page not found",
  "preview.on": "Draft preview mode",
  "preview.exit": "Exit",
};

const dictionaries: Record<Locale, Record<MessageKey, string>> = { uk, en };

export function t(locale: Locale, key: MessageKey): string {
  return dictionaries[locale][key];
}
