import type { Core } from "@strapi/strapi";

const DAY = 24 * 60 * 60 * 1000;
const at = (days: number, hour: number) => {
  const d = new Date(Date.now() + days * DAY);
  d.setUTCHours(hour, 0, 0, 0);
  return d.toISOString();
};

const paragraph = (text: string) => [
  { type: "paragraph", children: [{ type: "text", text }] },
];

const CATEGORIES = [
  { slug: "music", color: "#7c3aed", uk: "Музика", en: "Music" },
  { slug: "tech", color: "#0ea5e9", uk: "Технології", en: "Tech" },
  { slug: "art", color: "#f97316", uk: "Мистецтво", en: "Art" },
];

const VENUES = [
  {
    slug: "lviv-opera",
    city: "Львів",
    street: "просп. Свободи, 28",
    lat: 49.8441,
    lng: 24.0262,
    capacity: 1000,
    uk: "Оперний театр",
    en: "Opera House",
  },
  {
    slug: "kyiv-hub",
    city: "Київ",
    street: "вул. Хрещатик, 1",
    lat: 50.4501,
    lng: 30.5234,
    capacity: 300,
    uk: "Tech Hub Київ",
    en: "Kyiv Tech Hub",
  },
  {
    slug: "odesa-gallery",
    city: "Одеса",
    street: "вул. Дерибасівська, 10",
    lat: 46.4825,
    lng: 30.7233,
    capacity: 120,
    uk: "Галерея Одеса",
    en: "Odesa Gallery",
  },
];

/** Longer descriptions, so the detail page does not repeat the summary. */
const DETAILS: Record<string, { uk: string; en: string }> = {
  "jazz-night": {
    uk: "Квартет грає стандарти й власні композиції у два сети з антрактом. Вхід у зал за 30 хвилин до початку.",
    en: "A quartet plays standards and its own pieces in two sets with an interval. Doors open 30 minutes before the start.",
  },
  "open-air-concert": {
    uk: "Сцена у дворі театру, вхід вільний. Беріть пледи: концерт іде за будь-якої погоди, крім зливи.",
    en: "A stage in the theatre courtyard, free entry. Bring a blanket: the concert goes ahead in any weather except heavy rain.",
  },
  "frontend-meetup": {
    uk: "Три доповіді по 20 хвилин: headless CMS у продакшені, кеш у Next.js, тестування з Playwright. Потім нетворкінг.",
    en: "Three 20-minute talks: headless CMS in production, caching in Next.js, testing with Playwright. Networking afterwards.",
  },
  "headless-cms-workshop": {
    uk: "Практичний день: контентна модель, права, i18n, preview і деплой у Docker. Потрібен ноутбук з Node 22.",
    en: "A hands-on day: content model, permissions, i18n, preview and Docker deploy. Bring a laptop with Node 22.",
  },
  "modern-art-expo": {
    uk: "Живопис, графіка та інсталяції дванадцяти молодих авторів. Екскурсії з кураторкою щосуботи о 15:00.",
    en: "Painting, prints and installations by twelve young artists. Curator tours every Saturday at 15:00.",
  },
  "past-festival": {
    uk: "Фестиваль уже завершився. Подія лишається в базі, щоб перевіряти фільтр майбутніх подій.",
    en: "The festival is over. It stays in the data to test the upcoming-events filter.",
  },
};

const EVENTS = [
  {
    slug: "jazz-night",
    cat: "music",
    venue: "lviv-opera",
    start: [3, 17],
    end: [3, 20],
    free: false,
    price: 350,
    uk: ["Джазова ніч", "Вечір живого джазу."],
    en: ["Jazz Night", "An evening of live jazz."],
  },
  {
    slug: "open-air-concert",
    cat: "music",
    venue: "lviv-opera",
    start: [10, 15],
    end: [10, 18],
    free: true,
    uk: ["Open-air концерт", "Безкоштовний концерт просто неба."],
    en: ["Open-air Concert", "A free concert outdoors."],
  },
  {
    slug: "frontend-meetup",
    cat: "tech",
    venue: "kyiv-hub",
    start: [5, 16],
    end: [5, 19],
    free: true,
    uk: ["Frontend мітап", "Доповіді про Next.js і CMS."],
    en: ["Frontend Meetup", "Talks about Next.js and CMS."],
  },
  {
    slug: "headless-cms-workshop",
    cat: "tech",
    venue: "kyiv-hub",
    start: [14, 10],
    end: [14, 16],
    free: false,
    price: 900,
    uk: ["Воркшоп: headless CMS", "Strapi 5 від нуля до продакшену."],
    en: ["Headless CMS Workshop", "Strapi 5 from zero to production."],
  },
  {
    slug: "modern-art-expo",
    cat: "art",
    venue: "odesa-gallery",
    start: [7, 11],
    end: [21, 18],
    free: false,
    price: 120,
    uk: [
      "Виставка сучасного мистецтва",
      "Нові імена в українському мистецтві.",
    ],
    en: ["Modern Art Expo", "New names in Ukrainian art."],
  },
  {
    slug: "past-festival",
    cat: "art",
    venue: "odesa-gallery",
    start: [-20, 10],
    end: [-18, 18],
    free: true,
    uk: ["Минулий фестиваль", "Подія, що вже завершилась."],
    en: ["Past Festival", "An event that already ended."],
  },
];

/** The slice of the Document Service the seed uses. Typed loosely: seed data is checked by Strapi at runtime. */
interface Docs {
  create(params: Record<string, unknown>): Promise<{ documentId: string }>;
  update(params: Record<string, unknown>): Promise<unknown>;
  publish(params: Record<string, unknown>): Promise<unknown>;
}

const docs = (
  strapi: Core.Strapi,
  uid: Parameters<Core.Strapi["documents"]>[0],
): Docs => strapi.documents(uid) as unknown as Docs;

/** Creates a document in `uk`, adds the `en` version, publishes both. Returns its documentId. */
async function createLocalized(
  docs: Docs,
  uk: Record<string, unknown>,
  en: Record<string, unknown>,
): Promise<string> {
  const created = await docs.create({ locale: "uk", data: uk });
  await docs.update({
    documentId: created.documentId,
    locale: "en",
    data: en,
  });
  await docs.publish({ documentId: created.documentId, locale: "uk" });
  await docs.publish({ documentId: created.documentId, locale: "en" });
  return created.documentId;
}

/** Idempotent demo data, enabled with SEED_DEMO_DATA=true. Skips when categories already exist. */
export async function seedDemoData(strapi: Core.Strapi): Promise<void> {
  const categories = strapi.documents("api::category.category");
  const categoryDocs = docs(strapi, "api::category.category");
  if ((await categories.count({ locale: "uk" })) > 0) return;
  strapi.log.info("Seeding demo data...");

  const categoryIds = new Map<string, string>();
  for (const c of CATEGORIES) {
    const created = await categoryDocs.create({
      locale: "uk",
      data: { name: c.uk, slug: c.slug, color: c.color },
    });
    await categoryDocs.update({
      documentId: created.documentId,
      locale: "en",
      data: { name: c.en, slug: c.slug, color: c.color },
    });
    categoryIds.set(c.slug, created.documentId);
  }

  const venues = docs(strapi, "api::venue.venue");
  const venueIds = new Map<string, string>();
  for (const v of VENUES) {
    // Non-localized required fields must be sent again when a new locale is created.
    const shared = {
      slug: v.slug,
      capacity: v.capacity,
      address: { city: v.city, street: v.street, lat: v.lat, lng: v.lng },
    };
    const id = await createLocalized(
      venues,
      { ...shared, name: v.uk, description: paragraph(`${v.uk}: ${v.city}.`) },
      { ...shared, name: v.en, description: paragraph(`${v.en}: ${v.city}.`) },
    );
    venueIds.set(v.slug, id);
  }

  const events = docs(strapi, "api::event.event");
  for (const e of EVENTS) {
    const base = {
      slug: e.slug,
      startsAt: at(e.start[0] ?? 0, e.start[1] ?? 10),
      endsAt: at(e.end[0] ?? 0, e.end[1] ?? 12),
      isFree: e.free,
      price: e.free ? null : (e.price ?? null),
      category: categoryIds.get(e.cat),
      venue: venueIds.get(e.venue),
    };
    await createLocalized(
      events,
      {
        ...base,
        title: e.uk[0],
        summary: e.uk[1],
        description: paragraph(DETAILS[e.slug]?.uk ?? e.uk[1] ?? ""),
      },
      {
        ...base,
        title: e.en[0],
        summary: e.en[1],
        description: paragraph(DETAILS[e.slug]?.en ?? e.en[1] ?? ""),
      },
    );
  }

  const homepage = docs(strapi, "api::homepage.homepage");
  const blocks = (lang: "uk" | "en") => [
    {
      __component: "blocks.hero",
      title: lang === "uk" ? "Події та місця" : "Events and venues",
      subtitle: lang === "uk" ? "Знайди, куди піти" : "Find where to go",
      ctaLabel: lang === "uk" ? "Усі події" : "All events",
      ctaUrl: `/${lang}/events`,
    },
    {
      __component: "blocks.upcoming-events",
      title: lang === "uk" ? "Найближчі події" : "Upcoming events",
      limit: 6,
    },
    {
      __component: "blocks.faq",
      title: "FAQ",
      items: [
        {
          question:
            lang === "uk" ? "Чи безкоштовні події?" : "Are events free?",
          answer:
            lang === "uk"
              ? "Деякі так, фільтруйте за ціною."
              : "Some are, filter by price.",
        },
      ],
    },
  ];
  await createLocalized(
    homepage,
    { blocks: blocks("uk") },
    { blocks: blocks("en") },
  );
  strapi.log.info("Demo data seeded.");
}
