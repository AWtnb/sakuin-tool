import { describe, expect, it } from "vitest";
import { applyAddressCorrections, findAddressSuggestions } from "./addressCorrections";

describe("address corrections", () => {
  it("sorts, deduplicates and groups pages in one step without modifying the heading", () => {
    const content = "　――の歴史　　 ５，３，４，３，６－８  ";
    const [suggestion] = findAddressSuggestions(content);
    expect(suggestion.canApply).toBe(true);
    expect(suggestion.formatted).toBe("　――の歴史　　 3–8  ");
    expect(findAddressSuggestions(suggestion.formatted)).toEqual([]);
  });

  it("can apply and undo identical lines independently, retaining blank lines and line endings", () => {
    const original = "組版　　3, 1, 2, 2";
    const fixed = "組版　　1–3";
    const content = [original, "", original, "表紙　　7", ""].join("\r\n");
    const [first, second] = findAddressSuggestions(content);
    expect([first.index, second.index]).toEqual([0, 2]);
    const corrections = new Map<number, string>();
    const result = () => applyAddressCorrections(content, corrections);
    expect(result()).toBe(content);
    corrections.set(second.index, second.formatted);
    expect(result()).toBe([original, "", fixed, "表紙　　7", ""].join("\r\n"));
    corrections.set(first.index, first.formatted);
    expect(result()).toBe([fixed, "", fixed, "表紙　　7", ""].join("\r\n"));
    corrections.delete(second.index);
    expect(result()).toBe([fixed, "", original, "表紙　　7", ""].join("\r\n"));
    corrections.delete(first.index);
    expect(result()).toBe(content);
  });

  it("leaves correctly formatted pages and cross-references alone", () => {
    expect(findAddressSuggestions("活字　　1–4, 8\n印刷　→活版印刷")).toEqual([]);
  });

  it.each(["組版　　9–5", "組版　　3a, 1", "組版　　3,,1", "組版　　3, 01", "組版　→活字　　3, 1"])(
    "keeps suggestions for ambiguous entries advisory only: %s",
    (line) => {
      expect(findAddressSuggestions(line)).toMatchObject([{ original: line, canApply: false }]);
    },
  );
});
