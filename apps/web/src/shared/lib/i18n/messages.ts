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
  "error.title": "Сторінка не завантажилась",
  "error.cms": "Сервер з подіями не відповів. Спробуйте ще раз за хвилину.",
  "error.retry": "Спробувати ще раз",
  "error.code": "Код помилки",
  "notFound.title": "Сторінку не знайдено",
  "notFound.text":
    "Можливо, посилання застаріло або в адресі помилка. Події та локації на місці:",
  "notFound.eventTitle": "Цієї події немає в каталозі",
  "notFound.eventText":
    "Її могли зняти з публікації або перенести. Подивіться інші найближчі події.",
  "notFound.toEvents": "Усі події",
  "notFound.toVenues": "Усі локації",
  "notFound.home": "На головну",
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
  "error.title": "This page did not load",
  "error.cms": "The events server did not respond. Try again in a minute.",
  "error.retry": "Try again",
  "error.code": "Error code",
  "notFound.title": "Page not found",
  "notFound.text":
    "The link may be outdated or the address mistyped. Events and venues are still here:",
  "notFound.eventTitle": "This event is not in the catalog",
  "notFound.eventText":
    "It may have been unpublished or moved. Have a look at other upcoming events.",
  "notFound.toEvents": "All events",
  "notFound.toVenues": "All venues",
  "notFound.home": "Home",
  "preview.on": "Draft preview mode",
  "preview.exit": "Exit",
};

const dictionaries: Record<Locale, Record<MessageKey, string>> = { uk, en };

export function t(locale: Locale, key: MessageKey): string {
  return dictionaries[locale][key];
}
