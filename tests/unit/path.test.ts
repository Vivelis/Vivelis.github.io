import { describe, expect, it } from "vitest";
import { shortenPath } from "../../utils/path";

describe("shortenPath", () => {
  it("keeps a short path untouched", () => {
    expect(shortenPath("/en/oops", 20)).toBe("/en/oops");
  });

  it("truncates a long path within the limit", () => {
    const result = shortenPath("/a-very-long-path-that-nobody-will-ever-type", 12);
    expect(result).toHaveLength(12);
    expect(result.endsWith("…")).toBe(true);
    expect(result.startsWith("/a-very-lon")).toBe(true);
  });
});
