import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { server } from "@test/msw/server";

import { AppError } from "./errors";
import { fetchJson } from "./fetch-json";

const URL = "http://strapi.test/api/things";
const schema = z.object({ ok: z.boolean() });

describe("fetchJson", () => {
  it("returns parsed data", async () => {
    server.use(http.get(URL, () => HttpResponse.json({ ok: true })));
    await expect(fetchJson(URL, schema)).resolves.toEqual({ ok: true });
  });

  it("maps 404 to a not-found error without retrying", async () => {
    let calls = 0;
    server.use(
      http.get(URL, () => {
        calls++;
        return new HttpResponse(null, { status: 404 });
      }),
    );
    await expect(fetchJson(URL, schema)).rejects.toMatchObject({
      kind: "not-found",
    });
    expect(calls).toBe(1);
  });

  it("retries 5xx and then succeeds", async () => {
    let calls = 0;
    server.use(
      http.get(URL, () =>
        ++calls < 3
          ? new HttpResponse(null, { status: 503 })
          : HttpResponse.json({ ok: true }),
      ),
    );
    await expect(fetchJson(URL, schema)).resolves.toEqual({ ok: true });
    expect(calls).toBe(3);
  });

  it("gives up after the retry budget", async () => {
    server.use(http.get(URL, () => new HttpResponse(null, { status: 500 })));
    const error = await fetchJson(URL, schema, { retries: 1 }).catch(
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({ kind: "http", status: 500 });
  });

  it("reports an invalid response shape", async () => {
    server.use(http.get(URL, () => HttpResponse.json({ nope: 1 })));
    await expect(fetchJson(URL, schema)).rejects.toMatchObject({
      kind: "invalid-response",
    });
  });

  it("reports a timeout", async () => {
    server.use(
      http.get(URL, async () => {
        await new Promise((r) => setTimeout(r, 200));
        return HttpResponse.json({ ok: true });
      }),
    );
    await expect(
      fetchJson(URL, schema, { timeoutMs: 20, retries: 0 }),
    ).rejects.toMatchObject({ kind: "timeout" });
  });

  it("reports an abort caused by the caller", async () => {
    server.use(
      http.get(URL, async () => {
        await new Promise((r) => setTimeout(r, 200));
        return HttpResponse.json({ ok: true });
      }),
    );
    const controller = new AbortController();
    const promise = fetchJson(URL, schema, {
      signal: controller.signal,
      retries: 0,
    });
    controller.abort();
    await expect(promise).rejects.toMatchObject({ kind: "aborted" });
  });
});
