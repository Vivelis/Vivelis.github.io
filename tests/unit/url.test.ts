import { describe, expect, it } from "vitest";
import { isHttpUrl } from "../../utils/url";

describe("isHttpUrl", () => {
  it("accepts http and https URLs", () => {
    expect(isHttpUrl("https://github.com/Vivelis")).toBe(true);
    expect(isHttpUrl("http://localhost:3000")).toBe(true);
  });

  it("rejects dangerous or unparsable values", () => {
    expect(isHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isHttpUrl("data:text/html,<b>x</b>")).toBe(false);
    expect(isHttpUrl("#homelab")).toBe(false);
    expect(isHttpUrl("not a url")).toBe(false);
  });
});
