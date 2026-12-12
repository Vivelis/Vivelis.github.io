import { describe, expect, it } from "vitest";
import { getLanguageTag } from "../../utils/locale";

describe("getLanguageTag", () => {
  it("maps site locales to language tags", () => {
    expect(getLanguageTag("fr")).toBe("fr-FR");
    expect(getLanguageTag("en")).toBe("en-US");
  });
});
