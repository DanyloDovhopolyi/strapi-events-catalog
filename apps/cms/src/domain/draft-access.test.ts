import { describe, expect, it } from "vitest";

import { isDraftRequestAllowed } from "./draft-access";

describe("isDraftRequestAllowed", () => {
  it("allows requests that do not ask for drafts", () => {
    expect(
      isDraftRequestAllowed({ status: undefined, authStrategy: undefined }),
    ).toBe(true);
    expect(
      isDraftRequestAllowed({ status: "published", authStrategy: undefined }),
    ).toBe(true);
  });
  it("denies drafts to anonymous and end-user requests", () => {
    expect(
      isDraftRequestAllowed({ status: "draft", authStrategy: undefined }),
    ).toBe(false);
    expect(
      isDraftRequestAllowed({
        status: "draft",
        authStrategy: "users-permissions",
      }),
    ).toBe(false);
  });
  it("allows drafts with an API token", () => {
    expect(
      isDraftRequestAllowed({ status: "draft", authStrategy: "api-token" }),
    ).toBe(true);
  });
});
