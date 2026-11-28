import { expect, test } from "@playwright/test";

test("root redirects to the default locale", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/uk$/);
});

test("home renders the dynamic zone from the CMS", async ({ page }) => {
  await page.goto("/uk");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Найближчі події" }),
  ).toBeVisible();
});

test("free filter lives in the URL and narrows the list", async ({ page }) => {
  await page.goto("/uk/events");
  const cards = page.getByRole("heading", { level: 3 });
  await expect(cards.first()).toBeVisible();
  const all = await cards.count();

  await page.getByLabel("Лише безкоштовні").check();
  await page.getByRole("button", { name: "Показати" }).click();

  await expect(page).toHaveURL(/free=1/);
  // Web-first assertions retry while the new list streams in.
  await expect(page.getByRole("heading", { name: "Джазова ніч" })).toHaveCount(
    0,
  );
  await expect(cards.first()).toBeVisible();
  expect(await cards.count()).toBeLessThan(all);
  await expect(page.getByText("Безкоштовно").first()).toBeVisible();
});

test("city filter from a shared link", async ({ page }) => {
  await page.goto("/uk/events?city=Київ");
  await expect(
    page.getByRole("heading", { name: "Frontend мітап" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Джазова ніч" })).toHaveCount(
    0,
  );
});

test("language switch keeps the page", async ({ page }) => {
  await page.goto("/uk/events");
  await page.getByRole("link", { name: "en", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/events$/);
  await expect(
    page.getByRole("heading", { name: "Events", level: 1 }),
  ).toBeVisible();
});

test("event detail has structured data and a venue link", async ({ page }) => {
  await page.goto("/en/events/jazz-night");
  await expect(page.getByRole("heading", { name: "Jazz Night" })).toBeVisible();

  const raw = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  const data = JSON.parse(raw ?? "{}") as { "@type": string; name: string };
  expect(data["@type"]).toBe("Event");
  expect(data.name).toBe("Jazz Night");

  await page.getByRole("link", { name: "Opera House" }).click();
  await expect(page).toHaveURL(/\/en\/venues\/lviv-opera$/);
});

test("unknown event slug shows the event 404 and is not indexable", async ({
  page,
  request,
}) => {
  await page.goto("/uk/events/does-not-exist");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Цієї події немає в каталозі",
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Усі події" }).click();
  await expect(page).toHaveURL(/\/uk\/events$/);

  const html = await (await request.get("/uk/events/does-not-exist")).text();
  expect(html).toContain('name="robots" content="noindex"');
});

test("unknown path inside a locale shows the localized 404", async ({
  page,
}) => {
  await page.goto("/en/no-such-page");
  await expect(
    page.getByRole("heading", { level: 1, name: "Page not found" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "All venues" })).toBeVisible();
});

test("a path without a locale is redirected into the default locale", async ({
  page,
}) => {
  await page.goto("/events");
  await expect(page).toHaveURL(/\/uk\/events$/);

  await page.goto("/xx/whatever");
  await expect(page).toHaveURL(/\/uk\/xx\/whatever$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Сторінку не знайдено" }),
  ).toBeVisible();
});

test("webhook and preview endpoints reject bad secrets", async ({
  request,
}) => {
  expect((await request.post("/api/revalidate")).status()).toBe(401);
  expect(
    (
      await request.get("/api/preview?secret=nope&url=/uk", { maxRedirects: 0 })
    ).status(),
  ).toBe(401);
});
