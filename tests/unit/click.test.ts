import { describe, expect, it } from "vitest";
import { isPlainLeftClick, type ClickModifiers } from "../../utils/click";

const plainClick: ClickModifiers = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };

describe("isPlainLeftClick", () => {
  it("accepts a plain left click", () => {
    expect(isPlainLeftClick(plainClick)).toBe(true);
  });

  it.each(["ctrlKey", "metaKey", "shiftKey", "altKey"] as const)("rejects a click with %s", (modifier) => {
    expect(isPlainLeftClick({ ...plainClick, [modifier]: true })).toBe(false);
  });

  it("rejects middle and right clicks", () => {
    expect(isPlainLeftClick({ ...plainClick, button: 1 })).toBe(false);
    expect(isPlainLeftClick({ ...plainClick, button: 2 })).toBe(false);
  });
});
